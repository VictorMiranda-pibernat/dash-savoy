import dotenv from "dotenv";
dotenv.config();
import { LactalisBigQueryService } from "../src/bigqueryService";

async function test() {
  const res = await LactalisBigQueryService.fetchDashboardData(true);
  const comDesp = res.data.processos.filter(p => (p.despesasOperacionaisBrl || 0) > 0);
  console.log(`Processos com despesas: ${comDesp.length} de ${res.data.processos.length}`);
  
  if (comDesp.length > 0) {
    const p = comDesp[0];
    console.log("Sample Process:", p.referenciaLace, p.poCliente, p.modal, "Total Despesas:", p.despesasOperacionaisBrl);
    console.log("Despesas Itens count:", p.despesasItens?.length);
    console.log("Itens:", p.despesasItens?.slice(0, 3));
  }
}

test();
