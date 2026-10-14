import { BigQuery } from "@google-cloud/bigquery";
import dotenv from "dotenv";
dotenv.config();

const bq = new BigQuery({ projectId: "qualidade-poc" });

async function deepCheck() {
  const [modalStats] = await bq.query({
    query: `
      SELECT 
        SUBSTR(PROCESSO_NR, 1, 3) AS filial_codigo,
        UNIDADE_OPERACIONAL AS filial_nome,
        MODAL,
        COUNT(*) AS qtd_processos,
        ROUND(SUM(COALESCE(PESO_LIQUIDO, PESO_LIQUIDO_PLANILHA, 0)) / 1000, 1) AS volume_ton,
        ROUND(SUM(COALESCE(VALOR_USD, 0)), 2) AS valor_usd
      FROM \`warehouse-pibernat.Clientes_expo.LACTALIS_FCOMEX_EXPO\`
      GROUP BY 1, 2, 3
      ORDER BY 1, 4 DESC
    `
  });
  console.log("MODAIS POR FILIAL:");
  console.table(modalStats);

  const [paisesStats] = await bq.query({
    query: `
      SELECT 
        SUBSTR(PROCESSO_NR, 1, 3) AS filial_codigo,
        PAIS,
        COUNT(*) AS qtd_processos,
        ROUND(SUM(COALESCE(PESO_LIQUIDO, PESO_LIQUIDO_PLANILHA, 0)) / 1000, 1) AS volume_ton
      FROM \`warehouse-pibernat.Clientes_expo.LACTALIS_FCOMEX_EXPO\`
      GROUP BY 1, 2
      ORDER BY filial_codigo, qtd_processos DESC
    `
  });
  console.log("\nDESTINOS (PAÍSES) POR FILIAL:");
  console.table(paisesStats);

  const [plantasStats] = await bq.query({
    query: `
      SELECT 
        SUBSTR(PROCESSO_NR, 1, 3) AS filial_codigo,
        PLANTA_EXPORTADORA,
        COUNT(*) AS qtd_processos
      FROM \`warehouse-pibernat.Clientes_expo.LACTALIS_FCOMEX_EXPO\`
      GROUP BY 1, 2
      ORDER BY filial_codigo, qtd_processos DESC
    `
  });
  console.log("\nPLANTAS LACTALIS POR FILIAL:");
  console.table(plantasStats);
}

deepCheck().catch(console.error);
