import dotenv from "dotenv";
dotenv.config();

import { LactalisBigQueryService } from "../src/bigqueryService";

async function main() {
  console.log("🔍 Iniciando consulta completa sobre todos os dados...");
  const res = await LactalisBigQueryService.fetchDashboardData(true);

  console.log(`📡 Origem dos dados: ${res.fromBigQuery ? "BigQuery (REAL)" : "Mock Fallback"}`);
  console.log(`📦 Total de processos: ${res.data.processos.length}`);
  console.log(`🚢 Embarques de Exportação: ${res.data.kpis.totalEmbarques}`);
  console.log(`📋 DLVs: ${res.data.kpis.dlvCount}`);
  console.log(`⚖️ Volume Total: ${res.data.kpis.volumeTotalTon.toLocaleString('pt-BR')} Ton`);
  console.log(`💵 Valor Total FOB USD: $${res.data.kpis.valorTotalFobUsd.toLocaleString('en-US', { minimumFractionDigits: 2 })}`);
  console.log(`💰 Valor Total FOB BRL: R$ ${res.data.kpis.valorTotalFobBrl.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}`);
  console.log(`🏷️ Preço Médio/Kg: $${res.data.kpis.precoKgMedioUsd}/kg`);

  console.log("\n💰 --- DESPESAS OPERACIONAIS ---");
  console.log(`Total Despesas BRL (KPI): R$ ${res.data.kpis.totalDespesasBrl.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}`);
  console.log(`Total Despesas BRL (Root): R$ ${res.data.despesasTotaisBrl?.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}`);
  console.log(`Despesas Pagas BRL: R$ ${res.data.kpis.despesasPagasBrl?.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}`);
  console.log(`Despesas Pendentes BRL: R$ ${res.data.kpis.despesasPendentesBrl?.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}`);
  console.log(`Frete Internacional Total: R$ ${res.data.kpis.freteInternacionalTotalBrl?.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}`);
  console.log(`Frete Local / Rodov Total: R$ ${res.data.kpis.freteLocalTotalBrl?.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}`);
  console.log(`Taxas Portuárias / THC Total: R$ ${res.data.kpis.taxasLocaisTotalBrl?.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}`);
  console.log(`Estadias & Demurrage Total: R$ ${res.data.kpis.estadiasTotalBrl?.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}`);

  console.log("\n📊 --- CATEGORIAS DE DESPESAS ---");
  res.data.despesasPorCategoria?.forEach(c => {
    console.log(`- ${c.categoria}: R$ ${c.valorBrl.toLocaleString('pt-BR', { minimumFractionDigits: 2 })} (${c.percentual}%)`);
  });

  console.log("\n🚚 --- MODAIS DE TRANSPORTE ---");
  res.data.despesasPorModal?.forEach(m => {
    console.log(`- Modal ${m.modal}: R$ ${m.valorBrl.toLocaleString('pt-BR', { minimumFractionDigits: 2 })} | Média/Embarque: R$ ${m.mediaPorEmbarque.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}`);
  });

  console.log("\n🌎 --- DESTINOS INDIVIDUAIS (PAÍSES) ---");
  res.data.volumePorPais.slice(0, 10).forEach(p => {
    console.log(`- ${p.pais}: ${p.embarques} embarques | ${p.volumeTon} Ton | FOB USD: $${p.valorFobUsd?.toLocaleString('en-US')} | Despesas: R$ ${p.despesasBrl?.toLocaleString('pt-BR')}`);
  });

  console.log("\n🏢 --- CLIENTES (TOP 8) ---");
  const clientCounts: { [k: string]: number } = {};
  res.data.processos.forEach(p => {
    clientCounts[p.cliente] = (clientCounts[p.cliente] || 0) + 1;
  });
  Object.entries(clientCounts)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 8)
    .forEach(([cli, count]) => {
      console.log(`- ${cli}: ${count} processos`);
    });

  console.log("\n📑 --- AMOSTRA DE PROCESSOS COM DESPESAS PARSED ---");
  const procsWithDsp = res.data.processos.filter(p => (p.despesasOperacionaisBrl || 0) > 0);
  console.log(`Total de processos com despesas > 0: ${procsWithDsp.length}`);
  procsWithDsp.slice(0, 5).forEach(p => {
    console.log(`Processo ${p.id} (${p.poCliente}) - Modal: ${p.modal} - Destino: ${p.paisDestino} - Cliente: ${p.cliente}`);
    console.log(`  Despesa Total: R$ ${p.despesasOperacionaisBrl?.toLocaleString('pt-BR', { minimumFractionDigits: 2 })} | Itens: ${p.despesasItens?.length || 0}`);
    p.despesasItens?.slice(0, 3).forEach(it => {
      console.log(`    * ${it.despesa}: R$ ${it.valorRs?.toLocaleString('pt-BR', { minimumFractionDigits: 2 })} (${it.responsabilidade}) - ${it.situacao}`);
    });
  });
}

main().catch(err => {
  console.error("Erro na execução do teste:", err);
  process.exit(1);
});
