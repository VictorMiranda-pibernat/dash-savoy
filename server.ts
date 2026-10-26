import express from "express";
import path from "path";
import fs from "fs";
import { createServer as createViteServer } from "vite";
import dotenv from "dotenv";
import { generateMockPmiData } from "./src/mockPmiData";
import { PmiBigQueryService } from "./src/bigqueryService";

dotenv.config();

async function startServer() {
  const app = express();
  const PORT = process.env.PORT || 8080;
  const isProduction = process.env.NODE_ENV === "production";

  app.use(express.json());

  // Health check endpoint para Cloud Run / Docker
  app.get("/health", (req, res) => {
    res.status(200).json({ 
      status: "healthy", 
      service: "pmi-kpi-dashboard",
      client: "PMI Foods",
      timestamp: new Date().toISOString()
    });
  });

  // API do Dashboard PMI (busca do BigQuery ou Mock fallback)
  app.get(["/api/pmi/kpis", "/api/lactalis/kpis", "/api/kpis"], async (req, res) => {
    try {
      const forceRefresh = req.query.refresh === "true";
      const result = await PmiBigQueryService.fetchDashboardData(forceRefresh);
      return res.json({
        success: true,
        client: "PMI Foods",
        fromBigQuery: result.fromBigQuery,
        data: result.data
      });
    } catch (err: any) {
      console.error("Erro na rota /api/pmi/kpis:", err);
      const fallback = generateMockPmiData();
      return res.json({
        success: true,
        client: "PMI Foods",
        fromBigQuery: false,
        data: fallback
      });
    }
  });

  app.get(["/api/pmi/processes", "/api/lactalis/processes", "/api/processes"], async (req, res) => {
    try {
      const result = await PmiBigQueryService.fetchDashboardData(false);
      return res.json({
        success: true,
        client: "PMI Foods",
        fromBigQuery: result.fromBigQuery,
        total: result.data.processos.length,
        processes: result.data.processos
      });
    } catch (err: any) {
      console.error("Erro na rota /api/pmi/processes:", err);
      const fallback = generateMockPmiData();
      return res.json({
        success: true,
        client: "PMI Foods",
        fromBigQuery: false,
        total: fallback.processos.length,
        processes: fallback.processos
      });
    }
  });

  // Setup Vite em desenvolvimento ou Arquivos Estáticos em Produção
  if (!isProduction) {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa"
    });
    app.use(vite.middlewares);
  } else {
    const possiblePaths = [
      path.resolve(__dirname),
      path.resolve(__dirname, "dist"),
      path.resolve(process.cwd(), "dist"),
      path.resolve(process.cwd())
    ];
    const distPath = possiblePaths.find(p => fs.existsSync(path.resolve(p, "index.html"))) || path.resolve(__dirname);
    console.log(`Servindo arquivos estáticos de: ${distPath}`);
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.resolve(distPath, "index.html"));
    });
  }

  app.listen(PORT, () => {
    console.log(`🚀 PMI KPI Dashboard rodando na porta ${PORT} [${isProduction ? 'PROD' : 'DEV'}]`);
    console.log(`📊 Conectado a warehouse-pibernat.Clientes_impo.PMI_FCOMEX_IMPO`);
  });
}

startServer().catch(err => {
  console.error("Erro fatal ao iniciar servidor:", err);
  process.exit(1);
});
