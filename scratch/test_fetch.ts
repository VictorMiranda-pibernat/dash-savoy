import dotenv from "dotenv";
dotenv.config();
import { LactalisBigQueryService } from "../src/bigqueryService";

async function test() {
  const res = await LactalisBigQueryService.fetchDashboardData(true);
  console.log("fromBigQuery:", res.fromBigQuery);
  console.log("Total processos:", res.data.processos.length);
  console.log("Total embarques:", res.data.kpis.totalEmbarques);
  console.log("Total DLVs:", res.data.kpis.dlvCount);
  
  const modalCounts: any = {};
  const paisCounts: any = {};
  const clientCounts: any = {};
  
  res.data.processos.forEach(p => {
    modalCounts[p.modal] = (modalCounts[p.modal] || 0) + 1;
    paisCounts[p.paisDestino] = (paisCounts[p.paisDestino] || 0) + 1;
    clientCounts[p.cliente] = (clientCounts[p.cliente] || 0) + 1;
  });
  
  console.log("Modais:", modalCounts);
  console.log("Paises (top 10):", Object.entries(paisCounts).slice(0, 10));
  console.log("Clientes (top 10):", Object.entries(clientCounts).slice(0, 10));
}

test();
