import express from "express";
import path from "path";
import fs from "fs";
import { createServer as createViteServer } from "vite";
import dotenv from "dotenv";
import { generateMockLactalisData } from "./src/mockLactalisData";
import { LactalisBigQueryService } from "./src/bigqueryService";

dotenv.config();

async function startServer() {
  const app = express();
  const PORT = process.env.PORT || 8080;
  const isProduction = process.env.NODE_ENV === "production";

  app.use(express.json());

  // Health check endpoint para Cloud Run
  app.get("/health", (req, res) => {
    res.status(200).json({ status: "healthy", service: "lactalis-kpi-dashboard" });
  });

  // API do Dashboard Lactalis (busca do BigQuery ou Mock)
  app.get("/api/lactalis/kpis", async (req, res) => {
    try {
      const forceRefresh = req.query.refresh === "true";
      const result = await LactalisBigQueryService.fetchDashboardData(forceRefresh);
      return res.json({
        success: true,
        fromBigQuery: result.fromBigQuery,
        data: result.data
      });
    } catch (err: any) {
      console.error("Erro na rota /api/lactalis/kpis:", err);
      const fallback = generateMockLactalisData();
      return res.json({
        success: true,
        fromBigQuery: false,
        data: fallback
      });
    }
  });

  app.get("/api/lactalis/processes", async (req, res) => {
    try {
      const result = await LactalisBigQueryService.fetchDashboardData(false);
      return res.json({
        success: true,
        fromBigQuery: result.fromBigQuery,
        total: result.data.processos.length,
        processes: result.data.processos
      });
    } catch (err: any) {
      console.error("Erro na rota /api/lactalis/processes:", err);
      const fallback = generateMockLactalisData();
      return res.json({
        success: true,
        fromBigQuery: false,
        total: fallback.processos.length,
        processes: fallback.processos
      });
    }
  });

  // Compatibilidade com endpoints genéricos
  app.get("/api/kpis", async (req, res) => {
    const result = await LactalisBigQueryService.fetchDashboardData(false);
    res.json({
      success: true,
      fromBigQuery: result.fromBigQuery,
      data: result.data
    });
  });

  // Rota para Apresentação Executiva em Slides / PDF
  app.get(["/apresentacao", "/slides"], (req, res) => {
    const slidePaths = [
      path.resolve(__dirname, "apresentacao_slides.html"),
      path.resolve(process.cwd(), "apresentacao_slides.html"),
      path.resolve(__dirname, "dist", "apresentacao_slides.html")
    ];
    const found = slidePaths.find(p => fs.existsSync(p));
    if (found) {
      return res.sendFile(found);
    }
    return res.status(404).send("Apresentação não encontrada.");
  });

  app.get(["/apresentacao.pdf", "/slides.pdf", "/download-pdf"], (req, res) => {
    const pdfPaths = [
      path.resolve(__dirname, "Apresentacao_Executiva_Dashboard_Lactalis.pdf"),
      path.resolve(process.cwd(), "Apresentacao_Executiva_Dashboard_Lactalis.pdf"),
      path.resolve(__dirname, "dist", "Apresentacao_Executiva_Dashboard_Lactalis.pdf")
    ];
    const found = pdfPaths.find(p => fs.existsSync(p));
    if (found) {
      res.setHeader("Content-Type", "application/pdf");
      res.setHeader("Content-Disposition", 'inline; filename="Apresentacao_Executiva_Dashboard_Lactalis.pdf"');
      return res.sendFile(found);
    }
    return res.status(404).send("Arquivo PDF não encontrado.");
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
    console.log(`🚀 Lactalis KPI Dashboard rodando na porta ${PORT} [${isProduction ? 'PROD' : 'DEV'}]`);
  });
}

startServer().catch(err => {
  console.error("Erro fatal ao iniciar servidor:", err);
  process.exit(1);
});
