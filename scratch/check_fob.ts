import dotenv from "dotenv";
dotenv.config();
import { BigQuery } from "@google-cloud/bigquery";

const bq = new BigQuery({ projectId: "qualidade-poc" });
(async () => {
  const [rows] = await bq.query({ location: "southamerica-east1", query: `
    SELECT l.PROCESSO_NR, l.PROCESSO_ID, l.VMLE, l.VMCV, l.VALOR_USD, l.VALOR_RS,
           p.total_valor_le, p.total_valor_cv,
           (SELECT SUM(total_valor_le) FROM \`warehouse-pibernat.fcomex_exportacao.dues\` d WHERE CAST(d.processo_id AS STRING)=CAST(l.PROCESSO_ID AS STRING)) due_le,
           l.SITUACAO, l.DESPESAS
    FROM \`warehouse-pibernat.Clientes_expo.LACTALIS_FCOMEX_EXPO\` l
    LEFT JOIN \`warehouse-pibernat.fcomex_exportacao.processos\` p ON CAST(p.processo_id AS STRING)=CAST(l.PROCESSO_ID AS STRING)
    WHERE l.PROCESSO_ABERTURA >= '2026-05-01'
    LIMIT 400`});
  let semFob = 0; const ex: any[] = [];
  const sitSet: Record<string, number> = {};
  rows.forEach((r: any) => {
    const has = r.VMLE || r.due_le || r.total_valor_le || r.VALOR_USD || r.VMCV;
    if (!has) { semFob++; if (ex.length < 6) ex.push({ nr: r.PROCESSO_NR, VMLE: r.VMLE, VMCV: r.VMCV, VALOR_RS: r.VALOR_RS, p_le: r.total_valor_le, due_le: r.due_le }); }
    String(r.SITUACAO || "").split(",").forEach(s => { s = s.trim(); if (s) sitSet[s] = (sitSet[s] || 0) + 1; });
  });
  console.log("linhas:", rows.length, "sem nenhum valor FOB:", semFob);
  console.log(ex);
  console.log("tipos VMLE:", [...new Set(rows.slice(0, 50).map((r: any) => typeof r.VMLE + ":" + String(r.VMLE).slice(0, 15)))].slice(0, 8));
  console.log("SITUACAO valores:", sitSet);
})();
