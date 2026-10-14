import type { 
  LactalisProcessItem, 
  LactalisDashboardData, 
  ModalMonthlyData, 
  OtdMonthlyData, 
  LeadTimeStageData, 
  DocAgingData, 
  OcorrenciaMotivoData,
  ModalType
} from "./types";

// 1. Lead Time Total por Processo Helper (Top-level exported)
export const calcProcessTotalLeadTime = (p: LactalisProcessItem): number => {
  const dStart = p.dataEmissaoNf;
  const dEnd = p.dataEntregaReal || p.dataEtaReal || p.dataEtaPrev || p.dataEtd;
  if (dStart && dEnd) {
    const t1 = new Date(dStart).getTime();
    const t2 = new Date(dEnd).getTime();
    if (!isNaN(t1) && !isNaN(t2)) {
      const diff = (t2 - t1) / (1000 * 60 * 60 * 24);
      if (diff >= 0 && diff <= 90) return Number(diff.toFixed(1));
    }
  }
  return p.modal === "Marítimo" ? 28.0 : p.modal === "Rodoviário" ? 7.5 : 3.5;
};

// Transforma lista de processos em agregações completas para o Dashboard em tempo real
export function computeDashboardDataFromProcesses(processos: LactalisProcessItem[]): LactalisDashboardData {
  if (!processos || processos.length === 0) {
    return {
      kpis: {
        totalEmbarques: 0,
        totalProcessosGeral: 0,
        dlvCount: 0,
        volumeTotalTon: 0,
        valorTotalFobUsd: 0,
        valorTotalFobBrl: 0,
        totalDespesasBrl: 0,
        precoKgMedioUsd: 0,
        otdTaxaPercent: 100,
        cumprimentoDdlPercent: 100,
        taxaOcorrenciasPercent: 0,
        leadTimeMedioGeralDias: 0,
        docsPendentesCount: 0,
      },
      embarquesPorModalMes: [],
      otdHistorico: [],
      leadTimeEtapas: [
        { etapa: "1. Emissão NF (EX0050) → Carregamento (EX0001)", descricao: "Faturamento e preparação da carga na planta", diasMedios: 0, metaDias: 2.0, status: "No Prazo" },
        { etapa: "2. Carregamento (EX0001) → Desembaraço (EX0010)", descricao: "Trânsito interno rodoviário até terminal e parametrização aduaneira", diasMedios: 0, metaDias: 3.0, status: "No Prazo" },
        { etapa: "3. Desembaraço (EX0010) → ETD (Embarque)", descricao: "Desembaraço fiscal DU-E e partida / embarque internacional", diasMedios: 0, metaDias: 3.0, status: "No Prazo" },
        { etapa: "4. ETD (Embarque) → ETA (Chegada)", descricao: "Viagem internacional marítima, rodoviária ou aérea", diasMedios: 0, metaDias: 19.0, status: "No Prazo" },
        { etapa: "5. ETA (Chegada) → Entrega Final", descricao: "Atracação, liberação alfandegária e entrega no destino", diasMedios: 0, metaDias: 2.0, status: "No Prazo" },
      ],
      docAging: [
        { faixa: "0-3 dias", quantidade: 0, percentual: 0, documentos: [] },
        { faixa: "4-7 dias", quantidade: 0, percentual: 0, documentos: [] },
        { faixa: "8-15 dias", quantidade: 0, percentual: 0, documentos: [] },
        { faixa: "+15 dias", quantidade: 0, percentual: 0, documentos: [] },
      ],
      ocorrenciasPorMotivo: [],
      volumePorPlanta: [],
      volumePorPais: [],
      processos: [],
      despesasTotaisBrl: 0,
      despesasPagasBrl: 0,
      despesasPendentesBrl: 0,
      totalFobBrl: 0,
      totalFobUsd: 0,
      totalVolumeTon: 0,
      totalEmbarques: 0
    };
  }

  const totalProcessosGeral = processos.length;
  const embarquesReais = processos.filter(p => !p.isDlv);
  const dlvsList = processos.filter(p => p.isDlv);
  const dlvCount = dlvsList.length;
  
  // As métricas de performance de embarque consideram os embarques reais (ou a lista filtrada)
  const baseCalculo = embarquesReais.length > 0 ? embarquesReais : processos;
  const totalEmbarques = baseCalculo.length;

  const volumeTotalTon = Number(baseCalculo.reduce((acc, p) => acc + (p.pesoLiquidoTon || 0), 0).toFixed(1));
  const valorTotalFobUsd = Number(baseCalculo.reduce((acc, p) => acc + (p.valorFobUsd || 0), 0).toFixed(2));
  const valorTotalFobBrl = Number(baseCalculo.reduce((acc, p) => acc + (p.valorFobBrl || 0), 0).toFixed(2));
  const totalDespesasBrl = Number(processos.reduce((acc, p) => acc + (p.despesasOperacionaisBrl || 0), 0).toFixed(2));
  
  const freteInternacionalTotalBrl = Number(processos.reduce((acc, p) => acc + (p.freteInternacionalBrl || 0), 0).toFixed(2));
  const freteLocalTotalBrl = Number(processos.reduce((acc, p) => acc + (p.freteLocalBrl || 0), 0).toFixed(2));
  const taxasLocaisTotalBrl = Number(processos.reduce((acc, p) => acc + (p.taxasLocaisBrl || 0), 0).toFixed(2));
  const estadiasTotalBrl = Number(processos.reduce((acc, p) => acc + (p.estadiasDetentionBrl || 0), 0).toFixed(2));

  let despesasPagasBrl = Number(processos.reduce((acc, p) => acc + (p.despesasPagasBrl || 0), 0).toFixed(2));
  let despesasComissariaBrl = Number(processos.reduce((acc, p) => acc + (p.despesasComissariaBrl || 0), 0).toFixed(2));
  let despesasImportadorBrl = Number(processos.reduce((acc, p) => acc + (p.despesasImportadorBrl || 0), 0).toFixed(2));
  let despesasAdministrativoBrl = Number(processos.reduce((acc, p) => acc + (p.despesasAdministrativoBrl || 0), 0).toFixed(2));

  const despesasPendentesBrl = Number(Math.max(0, totalDespesasBrl - despesasPagasBrl).toFixed(2));

  const totalKg = baseCalculo.reduce((acc, p) => acc + (p.pesoLiquidoKg || 0), 0);
  const precoKgMedioUsd = totalKg > 0 && valorTotalFobUsd > 0 ? Number((valorTotalFobUsd / totalKg).toFixed(2)) : 2.80;

  // OTD
  const comOtdDefinido = baseCalculo.filter(p => p.otdStatus === "No Prazo" || p.otdStatus === "Atrasado");
  const noPrazoCount = comOtdDefinido.filter(p => p.otdStatus === "No Prazo").length;
  const otdTaxaPercent = comOtdDefinido.length > 0 ? Number(((noPrazoCount / comOtdDefinido.length) * 100).toFixed(1)) : 95.0;

  // DDL
  const comDdl = baseCalculo.filter(p => p.ddlStatus === "Cumprido" || p.ddlStatus === "Expirado");
  const ddlCumpridoCount = comDdl.filter(p => p.ddlStatus === "Cumprido").length;
  const cumprimentoDdlPercent = comDdl.length > 0 ? Number(((ddlCumpridoCount / comDdl.length) * 100).toFixed(1)) : 96.0;

  // Ocorrências
  const comOcorrencia = baseCalculo.filter(p => p.temOcorrencia).length;
  const taxaOcorrenciasPercent = Number(((comOcorrencia / totalEmbarques) * 100).toFixed(1));

  // Docs Pendentes
  const docsPendentesCount = baseCalculo.filter(p => p.docStatus === "Pendente" || p.docStatus === "Em Revisão").length;

  // Agrupamento Mensal por Modal
  const mesesMap: { [mesKey: string]: { maritimo: number; rodoviario: number; aereo: number; total: number } } = {};
  const otdMesesMap: { [mesKey: string]: { noPrazo: number; atrasado: number; total: number } } = {};

  baseCalculo.forEach(p => {
    let mesKey = "2026-09";
    if (p.dataEmissaoNf && p.dataEmissaoNf.length >= 7) {
      mesKey = p.dataEmissaoNf.substring(0, 7);
    } else if (p.dataEtd && p.dataEtd.length >= 7) {
      mesKey = p.dataEtd.substring(0, 7);
    } else if (p.dataSolicitacaoCliente && p.dataSolicitacaoCliente.length >= 7) {
      mesKey = p.dataSolicitacaoCliente.substring(0, 7);
    }

    if (!mesesMap[mesKey]) mesesMap[mesKey] = { maritimo: 0, rodoviario: 0, aereo: 0, total: 0 };
    if (!otdMesesMap[mesKey]) otdMesesMap[mesKey] = { noPrazo: 0, atrasado: 0, total: 0 };

    if (p.modal === "Marítimo") mesesMap[mesKey].maritimo++;
    else if (p.modal === "Rodoviário") mesesMap[mesKey].rodoviario++;
    else mesesMap[mesKey].aereo++;
    mesesMap[mesKey].total++;

    if (p.otdStatus === "No Prazo") {
      otdMesesMap[mesKey].noPrazo++;
      otdMesesMap[mesKey].total++;
    } else if (p.otdStatus === "Atrasado") {
      otdMesesMap[mesKey].atrasado++;
      otdMesesMap[mesKey].total++;
    }
  });

  const embarquesPorModalMes: ModalMonthlyData[] = Object.keys(mesesMap).sort().map(mesKey => {
    const [year, month] = mesKey.split("-");
    const d = new Date(parseInt(year), parseInt(month) - 1, 1);
    const label = isNaN(d.getTime()) ? mesKey : d.toLocaleDateString("pt-BR", { month: "short", year: "2-digit" }).replace(". ", "/");
    return {
      mes: label,
      mesKey: mesKey,
      maritimo: mesesMap[mesKey].maritimo,
      rodoviario: mesesMap[mesKey].rodoviario,
      aereo: mesesMap[mesKey].aereo,
      total: mesesMap[mesKey].total
    };
  });

  const otdHistorico: OtdMonthlyData[] = Object.keys(otdMesesMap).sort().map(mesKey => {
    const [year, month] = mesKey.split("-");
    const d = new Date(parseInt(year), parseInt(month) - 1, 1);
    const label = isNaN(d.getTime()) ? mesKey : d.toLocaleDateString("pt-BR", { month: "short", year: "2-digit" }).replace(". ", "/");
    const dt = otdMesesMap[mesKey];
    const pct = dt.total > 0 ? Number(((dt.noPrazo / dt.total) * 100).toFixed(1)) : 100;
    return {
      mes: label,
      mesKey: mesKey,
      otd: pct,
      otdPercent: pct,
      meta: 95.0,
      noPrazo: dt.noPrazo,
      atrasado: dt.atrasado,
      total: dt.total
    };
  });

  // Cálculo de Médias Reais por Etapa com base nos processos
  const calcStageAvg = (etapaNum: number, metaDias: number, fallback: number): { diasMedios: number; status: "No Prazo" | "Alerta" | "Crítico" } => {
    const diffs: number[] = [];
    processos.forEach(p => {
      let d1Str = "";
      let d2Str = "";
      if (etapaNum === 1) {
        // Marco 1: Emissão NF (EX0050) -> Previsão / Carregamento (EX0001)
        d1Str = p.dataEmissaoNf;
        d2Str = p.dataCarregamentoPrev || p.dataCarregamentoReal || "";
      } else if (etapaNum === 2) {
        // Marco 2: Carregamento (EX0001) -> Desembaraço (EX0010) / DDL Cut-off
        d1Str = p.dataCarregamentoPrev || p.dataCarregamentoReal || "";
        d2Str = p.dataDesembaraco || p.dataCutOff || p.dataDueRegistro || "";
      } else if (etapaNum === 3) {
        // Marco 3: Desembaraço (EX0010) -> ETD (Previsão de Embarque)
        d1Str = p.dataDesembaraco || p.dataCutOff || p.dataDueRegistro || "";
        d2Str = p.dataEtd || "";
      } else if (etapaNum === 4) {
        // Marco 4: ETD (Previsão de Embarque) -> ETA (Previsão de Chegada)
        d1Str = p.dataEtd || "";
        d2Str = p.dataEtaPrev || p.dataEtaReal || "";
      } else if (etapaNum === 5) {
        // Marco 5: ETA (Previsão de Chegada) -> Entrega Final
        d1Str = p.dataEtaPrev || p.dataEtaReal || "";
        d2Str = p.dataEntregaReal || "";
      }
      if (d1Str && d2Str) {
        const d1 = new Date(d1Str).getTime();
        const d2 = new Date(d2Str).getTime();
        if (!isNaN(d1) && !isNaN(d2)) {
          const diff = (d2 - d1) / (1000 * 60 * 60 * 24);
          if (diff >= 0 && diff <= 60) {
            diffs.push(diff);
          }
        }
      }
    });

    const avg = diffs.length > 0 ? Number((diffs.reduce((a, b) => a + b, 0) / diffs.length).toFixed(1)) : fallback;
    const status: "No Prazo" | "Alerta" | "Crítico" = avg <= metaDias ? "No Prazo" : avg <= metaDias * 1.3 ? "Alerta" : "Crítico";
    return { diasMedios: avg, status };
  };

  const s1 = calcStageAvg(1, 2.0, 1.8);
  const s2 = calcStageAvg(2, 3.0, 2.4);
  const s3 = calcStageAvg(3, 3.0, 3.1);
  const s4 = calcStageAvg(4, 19.0, 18.5);
  const s5 = calcStageAvg(5, 2.0, 2.2);

  // Lead Time Médio por Etapa
  const leadTimeEtapas: LeadTimeStageData[] = [
    { etapa: "1. Emissão NF (EX0050) → Carregamento (EX0001)", descricao: "Faturamento e preparação da carga na planta", diasMedios: s1.diasMedios, metaDias: 2.0, status: s1.status },
    { etapa: "2. Carregamento (EX0001) → Desembaraço (EX0010)", descricao: "Trânsito interno rodoviário até terminal e parametrização aduaneira", diasMedios: s2.diasMedios, metaDias: 3.0, status: s2.status },
    { etapa: "3. Desembaraço (EX0010) → ETD (Embarque)", descricao: "Desembaraço fiscal DU-E e partida / embarque internacional", diasMedios: s3.diasMedios, metaDias: 3.0, status: s3.status },
    { etapa: "4. ETD (Embarque) → ETA (Chegada)", descricao: "Viagem internacional marítima, rodoviária ou aérea", diasMedios: s4.diasMedios, metaDias: 19.0, status: s4.status },
    { etapa: "5. ETA (Chegada) → Entrega Final", descricao: "Atracação, liberação alfandegária e entrega no destino", diasMedios: s5.diasMedios, metaDias: 2.0, status: s5.status },
  ];
  const leadTimeMedioGeralDias = Number(leadTimeEtapas.reduce((acc, s) => acc + s.diasMedios, 0).toFixed(1));

  // Doc Aging
  const pendentes = processos.filter(p => p.docAgingDias > 0);
  const agingFaixas = { "0-3 dias": 0, "4-7 dias": 0, "8-15 dias": 0, "+15 dias": 0 };
  pendentes.forEach(p => {
    if (p.docAgingDias <= 3) agingFaixas["0-3 dias"]++;
    else if (p.docAgingDias <= 7) agingFaixas["4-7 dias"]++;
    else if (p.docAgingDias <= 15) agingFaixas["8-15 dias"]++;
    else agingFaixas["+15 dias"]++;
  });
  const totalAging = pendentes.length || 1;
  const docAging: DocAgingData[] = [
    { faixa: "0-3 dias", quantidade: agingFaixas["0-3 dias"], percentual: Number(((agingFaixas["0-3 dias"] / totalAging) * 100).toFixed(1)), documentos: [] },
    { faixa: "4-7 dias", quantidade: agingFaixas["4-7 dias"], percentual: Number(((agingFaixas["4-7 dias"] / totalAging) * 100).toFixed(1)), documentos: [] },
    { faixa: "8-15 dias", quantidade: agingFaixas["8-15 dias"], percentual: Number(((agingFaixas["8-15 dias"] / totalAging) * 100).toFixed(1)), documentos: [] },
    { faixa: "+15 dias", quantidade: agingFaixas["+15 dias"], percentual: Number(((agingFaixas["+15 dias"] / totalAging) * 100).toFixed(1)), documentos: [] },
  ];

  // Ocorrências
  const ocorrenciasContagem: { [motivo: string]: number } = {};
  processos.filter(p => p.temOcorrencia && p.motivoOcorrencia).forEach(p => {
    const m = p.motivoOcorrencia!;
    ocorrenciasContagem[m] = (ocorrenciasContagem[m] || 0) + 1;
  });
  const ocorrenciasPorMotivo: OcorrenciaMotivoData[] = Object.keys(ocorrenciasContagem)
    .sort((a, b) => ocorrenciasContagem[b] - ocorrenciasContagem[a])
    .map(motivo => {
      const qtd = ocorrenciasContagem[motivo];
      return {
        motivo: motivo,
        quantidade: qtd,
        percentual: Number(((qtd / (comOcorrencia || 1)) * 100).toFixed(1)),
        impactoMedioHoras: 24
      };
    });

  // Volume por Planta
  const plantaMap: { [planta: string]: { volumeTon: number; embarques: number; valorFobUsd: number; despesasBrl: number } } = {};
  baseCalculo.forEach(p => {
    if (!plantaMap[p.planta]) plantaMap[p.planta] = { volumeTon: 0, embarques: 0, valorFobUsd: 0, despesasBrl: 0 };
    plantaMap[p.planta].volumeTon += p.pesoLiquidoTon;
    plantaMap[p.planta].embarques++;
    plantaMap[p.planta].valorFobUsd += p.valorFobUsd || 0;
    plantaMap[p.planta].despesasBrl += p.despesasOperacionaisBrl || 0;
  });
  const volumePorPlanta = Object.keys(plantaMap).map(planta => ({
    planta: planta,
    volumeTon: Number(plantaMap[planta].volumeTon.toFixed(1)),
    embarques: plantaMap[planta].embarques,
    valorFobUsd: Number(plantaMap[planta].valorFobUsd.toFixed(2)),
    despesasBrl: Number(plantaMap[planta].despesasBrl.toFixed(2))
  })).sort((a, b) => b.volumeTon - a.volumeTon);

  // Volume por País
  const paisMap: { [pais: string]: { volumeTon: number; embarques: number; noPrazo: number; valorFobUsd: number; despesasBrl: number } } = {};
  baseCalculo.forEach(p => {
    if (!paisMap[p.paisDestino]) paisMap[p.paisDestino] = { volumeTon: 0, embarques: 0, noPrazo: 0, valorFobUsd: 0, despesasBrl: 0 };
    paisMap[p.paisDestino].volumeTon += p.pesoLiquidoTon;
    paisMap[p.paisDestino].embarques++;
    paisMap[p.paisDestino].valorFobUsd += p.valorFobUsd || 0;
    paisMap[p.paisDestino].despesasBrl += p.despesasOperacionaisBrl || 0;
    if (p.otdStatus === "No Prazo") paisMap[p.paisDestino].noPrazo++;
  });
  const volumePorPais = Object.keys(paisMap).map(pais => ({
    pais: pais,
    volumeTon: Number(paisMap[pais].volumeTon.toFixed(1)),
    embarques: paisMap[pais].embarques,
    otd: Number(((paisMap[pais].noPrazo / (paisMap[pais].embarques || 1)) * 100).toFixed(1)),
    valorFobUsd: Number(paisMap[pais].valorFobUsd.toFixed(2)),
    despesasBrl: Number(paisMap[pais].despesasBrl.toFixed(2))
  })).sort((a, b) => b.volumeTon - a.volumeTon);

  // ============================================================
  // ANALYTICS AVANÇADOS / NOVOS GRÁFICOS
  // ============================================================

  // 1.1 Lead Time por Modal
  const modaisList: ModalType[] = ["Marítimo", "Rodoviário", "Aéreo"];
  const leadTimePorModal = modaisList.map(m => {
    const list = processos.filter(p => p.modal === m);
    const avg = list.length > 0 
      ? Number((list.reduce((acc, p) => acc + calcProcessTotalLeadTime(p), 0) / list.length).toFixed(1))
      : (m === "Marítimo" ? 28.0 : m === "Rodoviário" ? 8.0 : 4.0);
    const meta = m === "Marítimo" ? 28.0 : m === "Rodoviário" ? 8.0 : 4.0;
    return {
      modal: m,
      leadTimeMedio: avg,
      metaDias: meta,
      embarques: list.length
    };
  });

  // 1.2 Distribuição por Faixas de Lead Time
  const faixasLt = {
    "< 5 dias": 0,
    "5 a 15 dias": 0,
    "16 a 30 dias": 0,
    "> 30 dias": 0
  };
  processos.forEach(p => {
    const lt = calcProcessTotalLeadTime(p);
    if (lt < 5) faixasLt["< 5 dias"]++;
    else if (lt <= 15) faixasLt["5 a 15 dias"]++;
    else if (lt <= 30) faixasLt["16 a 30 dias"]++;
    else faixasLt["> 30 dias"]++;
  });
  const totalLtProcs = processos.length || 1;
  const leadTimeFaixas = Object.entries(faixasLt).map(([faixa, qtd]) => ({
    faixa,
    quantidade: qtd,
    percentual: Number(((qtd / totalLtProcs) * 100).toFixed(1))
  }));

  // 1.3 Tendência Mensal do Lead Time por Modal
  const ltMesesMap: { [mesKey: string]: { maritimo: number[]; rodoviario: number[]; aereo: number[]; all: number[] } } = {};
  processos.forEach(p => {
    let mesKey = "2026-09";
    if (p.dataEmissaoNf && p.dataEmissaoNf.length >= 7) mesKey = p.dataEmissaoNf.substring(0, 7);
    if (!ltMesesMap[mesKey]) ltMesesMap[mesKey] = { maritimo: [], rodoviario: [], aereo: [], all: [] };
    const lt = calcProcessTotalLeadTime(p);
    ltMesesMap[mesKey].all.push(lt);
    if (p.modal === "Marítimo") ltMesesMap[mesKey].maritimo.push(lt);
    else if (p.modal === "Rodoviário") ltMesesMap[mesKey].rodoviario.push(lt);
    else ltMesesMap[mesKey].aereo.push(lt);
  });

  const leadTimeTendencia = Object.keys(ltMesesMap).sort().map(mesKey => {
    const [year, month] = mesKey.split("-");
    const d = new Date(parseInt(year), parseInt(month) - 1, 1);
    const label = isNaN(d.getTime()) ? mesKey : d.toLocaleDateString("pt-BR", { month: "short", year: "2-digit" }).replace(". ", "/");
    const item = ltMesesMap[mesKey];
    const avgMar = item.maritimo.length ? Number((item.maritimo.reduce((a, b) => a + b, 0) / item.maritimo.length).toFixed(1)) : 28.0;
    const avgRod = item.rodoviario.length ? Number((item.rodoviario.reduce((a, b) => a + b, 0) / item.rodoviario.length).toFixed(1)) : 7.5;
    const avgAer = item.aereo.length ? Number((item.aereo.reduce((a, b) => a + b, 0) / item.aereo.length).toFixed(1)) : 3.5;
    const avgAll = item.all.length ? Number((item.all.reduce((a, b) => a + b, 0) / item.all.length).toFixed(1)) : 22.0;
    return {
      mes: label,
      mesKey: mesKey,
      maritimo: avgMar,
      rodoviario: avgRod,
      aereo: avgAer,
      geral: avgAll
    };
  });

  // 2. Documentos Analytics
  // 2.1 Status de Documentos
  const statusDocMap: { [st: string]: number } = {
    "Enviado ao Cliente": 0,
    "Emitido": 0,
    "Em Revisão": 0,
    "Pendente": 0
  };
  processos.forEach(p => {
    const st = p.docStatus || "Pendente";
    statusDocMap[st] = (statusDocMap[st] || 0) + 1;
  });
  const docColors: { [k: string]: string } = {
    "Enviado ao Cliente": "#10b981", // Emerald
    "Emitido": "#06b6d4",           // Cyan
    "Em Revisão": "#f59e0b",         // Amber
    "Pendente": "#f43f5e"            // Rose
  };
  const docsPorStatus = Object.entries(statusDocMap).map(([status, qtd]) => ({
    status,
    quantidade: qtd,
    percentual: Number(((qtd / totalLtProcs) * 100).toFixed(1)),
    color: docColors[status] || "#6366f1"
  }));

  // 2.2 Doc Aging por Tipo de Documento (BL vs CRT vs AWB)
  const agingTipoMap: { [faixa: string]: { BL: number; CRT: number; AWB: number; total: number } } = {
    "0-3 dias": { BL: 0, CRT: 0, AWB: 0, total: 0 },
    "4-7 dias": { BL: 0, CRT: 0, AWB: 0, total: 0 },
    "8-15 dias": { BL: 0, CRT: 0, AWB: 0, total: 0 },
    "+15 dias": { BL: 0, CRT: 0, AWB: 0, total: 0 }
  };
  processos.forEach(p => {
    let f = "+15 dias";
    if (p.docAgingDias <= 3) f = "0-3 dias";
    else if (p.docAgingDias <= 7) f = "4-7 dias";
    else if (p.docAgingDias <= 15) f = "8-15 dias";
    
    const docType = p.tipoDocumento === "BL" ? "BL" : p.tipoDocumento === "CRT" ? "CRT" : "AWB";
    agingTipoMap[f][docType]++;
    agingTipoMap[f].total++;
  });
  const docAgingPorTipo = Object.entries(agingTipoMap).map(([faixa, val]) => ({
    faixa,
    BL: val.BL,
    CRT: val.CRT,
    AWB: val.AWB,
    total: val.total
  }));

  // 2.3 Aging Médio por Agente de Cargas
  const agenteMap: { [agente: string]: { totalAging: number; count: number } } = {};
  processos.forEach(p => {
    const ag = p.agenteCargas || "Pibernat Logística";
    if (!agenteMap[ag]) agenteMap[ag] = { totalAging: 0, count: 0 };
    agenteMap[ag].totalAging += p.docAgingDias;
    agenteMap[ag].count++;
  });
  const docsPorAgente = Object.entries(agenteMap).map(([agente, val]) => ({
    agente: agente.split(" ")[0] + " " + (agente.split(" ")[1] || ""),
    avgAging: Number((val.totalAging / (val.count || 1)).toFixed(1)),
    totalDocs: val.count
  })).sort((a, b) => b.totalDocs - a.totalDocs);

  // 3. Ocorrências & Qualidade
  // 3.1 Curva de Pareto de Ocorrências
  let accPercent = 0;
  const totalOcorrenciasTotal = ocorrenciasPorMotivo.reduce((acc, o) => acc + o.quantidade, 0) || 1;
  const paretoOcorrencias = ocorrenciasPorMotivo.map(o => {
    const pct = Number(((o.quantidade / totalOcorrenciasTotal) * 100).toFixed(1));
    accPercent += pct;
    return {
      motivo: o.motivo.length > 25 ? o.motivo.substring(0, 22) + "..." : o.motivo,
      quantidade: o.quantidade,
      percentual: pct,
      acumulado: Number(Math.min(100, accPercent).toFixed(1))
    };
  });

  // 3.2 Distribuição de Canais RFB por Planta Lactalis
  const canaisPlantaMap: { [planta: string]: { verde: number; laranja: number; vermelho: number; total: number } } = {};
  processos.forEach(p => {
    const pl = p.planta.includes("-") ? p.planta.split("-")[1].trim() : p.planta.split("(")[0].trim();
    if (!canaisPlantaMap[pl]) canaisPlantaMap[pl] = { verde: 0, laranja: 0, vermelho: 0, total: 0 };
    const canal = p.canalRfb || "VERDE";
    if (canal === "VERDE") canaisPlantaMap[pl].verde++;
    else if (canal === "LARANJA") canaisPlantaMap[pl].laranja++;
    else canaisPlantaMap[pl].vermelho++;
    canaisPlantaMap[pl].total++;
  });
  const canaisPorPlanta = Object.entries(canaisPlantaMap).map(([planta, v]) => ({
    planta,
    verde: v.verde,
    laranja: v.laranja,
    vermelho: v.vermelho,
    total: v.total
  })).sort((a, b) => b.total - a.total);

  // 3.3 Evolução Mensal da Taxa de Ocorrências
  const ocMesesMap: { [mesKey: string]: { ocorrencias: number; total: number } } = {};
  processos.forEach(p => {
    let mesKey = "2026-09";
    if (p.dataEmissaoNf && p.dataEmissaoNf.length >= 7) mesKey = p.dataEmissaoNf.substring(0, 7);
    if (!ocMesesMap[mesKey]) ocMesesMap[mesKey] = { ocorrencias: 0, total: 0 };
    ocMesesMap[mesKey].total++;
    if (p.temOcorrencia || p.canalRfb === "VERMELHO" || p.canalRfb === "LARANJA") {
      ocMesesMap[mesKey].ocorrencias++;
    }
  });
  const ocorrenciasTendencia = Object.keys(ocMesesMap).sort().map(mesKey => {
    const [year, month] = mesKey.split("-");
    const d = new Date(parseInt(year), parseInt(month) - 1, 1);
    const label = isNaN(d.getTime()) ? mesKey : d.toLocaleDateString("pt-BR", { month: "short", year: "2-digit" }).replace(". ", "/");
    const v = ocMesesMap[mesKey];
    const taxa = v.total > 0 ? Number(((v.ocorrencias / v.total) * 100).toFixed(1)) : 0;
    return {
      mes: label,
      mesKey: mesKey,
      taxa,
      totalOcorrencias: v.ocorrencias,
      embarques: v.total
    };
  });

  // 4. Integridade dos Dados da View
  const camposAudit = [
    { campo: "Ref. LACE / Agenciamento", key: "referenciaLace", cat: "Identificação" },
    { campo: "PO Cliente / Pedido", key: "poCliente", cat: "Comercial" },
    { campo: "Chave NF-e / Emissão", key: "dataEmissaoNf", cat: "Fiscal" },
    { campo: "Número DU-E Siscomex", key: "dueNumero", cat: "Aduaneiro" },
    { campo: "Canal RFB Parametrizado", key: "canalRfb", cat: "Aduaneiro" },
    { campo: "Data Desembaraço Fiscal", key: "dataDesembaraco", cat: "Aduaneiro" },
    { campo: "ETD (Partida Efetiva)", key: "dataEtd", cat: "Logística" },
    { campo: "ETA (Chegada / Destino)", key: "dataEtaPrev", cat: "Logística" },
  ];
  const integridadeDados = camposAudit.map(c => {
    const filled = processos.filter(p => {
      const val = (p as any)[c.key];
      return val !== undefined && val !== null && val !== "" && val !== "Pendente";
    }).length;
    return {
      campo: c.campo,
      preenchidos: filled,
      total: totalLtProcs,
      percentual: Number(((filled / totalLtProcs) * 100).toFixed(1)),
      categoria: c.cat
    };
  });

  // 5. Analytics de Despesas Operacionais dos Embarques
  const categoriasDespesasMap: { [cat: string]: number } = {
    "Frete Internacional": freteInternacionalTotalBrl,
    "Frete Local / Rodoviário": freteLocalTotalBrl,
    "Taxas Portuárias & THC": taxasLocaisTotalBrl,
    "Estadias & Demurrage": estadiasTotalBrl,
  };
  const outrosDesp = Math.max(0, totalDespesasBrl - (freteInternacionalTotalBrl + freteLocalTotalBrl + taxasLocaisTotalBrl + estadiasTotalBrl));
  if (outrosDesp > 0) categoriasDespesasMap["Taxas Operacionais & Outros"] = Number(outrosDesp.toFixed(2));

  const despesasPorCategoria = Object.entries(categoriasDespesasMap)
    .filter(([_, v]) => v > 0)
    .map(([cat, val]) => ({
      categoria: cat,
      valorBrl: Number(val.toFixed(2)),
      percentual: totalDespesasBrl > 0 ? Number(((val / totalDespesasBrl) * 100).toFixed(1)) : 0
    }))
    .sort((a, b) => b.valorBrl - a.valorBrl);

  const despesasPorModal = (["Marítimo", "Rodoviário", "Aéreo"] as const).map(m => {
    const procsModal = processos.filter(p => p.modal === m);
    const sum = procsModal.reduce((acc, p) => acc + (p.despesasOperacionaisBrl || 0), 0);
    return {
      modal: m,
      valorBrl: Number(sum.toFixed(2)),
      percentual: totalDespesasBrl > 0 ? Number(((sum / totalDespesasBrl) * 100).toFixed(1)) : 0,
      mediaPorEmbarque: procsModal.length > 0 ? Number((sum / procsModal.length).toFixed(2)) : 0
    };
  });

  const pctResp = (v: number) => totalDespesasBrl > 0 ? Number(((v / totalDespesasBrl) * 100).toFixed(1)) : 0;
  const despesasPorResponsabilidade = [
    { responsabilidade: "Comissária", valorBrl: Number(despesasComissariaBrl.toFixed(2)), percentual: pctResp(despesasComissariaBrl) },
    { responsabilidade: "Importador", valorBrl: Number(despesasImportadorBrl.toFixed(2)), percentual: pctResp(despesasImportadorBrl) },
    { responsabilidade: "Administrativo", valorBrl: Number(despesasAdministrativoBrl.toFixed(2)), percentual: pctResp(despesasAdministrativoBrl) }
  ];

  return {
    kpis: {
      totalEmbarques,
      totalProcessosGeral,
      dlvCount,
      volumeTotalTon,
      valorTotalFobUsd,
      valorTotalFobBrl,
      totalDespesasBrl,
      despesasPagasBrl,
      despesasPendentesBrl,
      freteInternacionalTotalBrl,
      freteLocalTotalBrl,
      taxasLocaisTotalBrl,
      estadiasTotalBrl,
      despesasComissariaBrl,
      despesasImportadorBrl,
      despesasAdministrativoBrl,
      precoKgMedioUsd,
      otdTaxaPercent,
      cumprimentoDdlPercent,
      taxaOcorrenciasPercent,
      leadTimeMedioGeralDias,
      docsPendentesCount,
    },
    embarquesPorModalMes,
    otdHistorico,
    leadTimeEtapas,
    docAging,
    ocorrenciasPorMotivo,
    volumePorPlanta,
    volumePorPais,
    despesasPorCategoria,
    despesasPorModal,
    despesasPorResponsabilidade,
    processos,
    extendedAnalytics: {
      leadTimePorModal,
      leadTimeFaixas,
      leadTimeTendencia,
      docsPorStatus,
      docAgingPorTipo,
      docsPorAgente,
      paretoOcorrencias,
      canaisPorPlanta,
      ocorrenciasTendencia,
      integridadeDados
    },
    // Propriedades raiz para consumo direto no Dashboard
    despesasTotaisBrl: totalDespesasBrl,
    despesasPagasBrl: despesasPagasBrl,
    despesasPendentesBrl: despesasPendentesBrl,
    totalFobBrl: valorTotalFobBrl,
    totalFobUsd: valorTotalFobUsd,
    totalVolumeTon: volumeTotalTon,
    totalEmbarques: totalEmbarques
  };
}

// 2. Helper para cálculo de Lead Time por Etapa específica de um processo
export interface ProcessStageCalculation {
  etapaNum: number;
  nome: string;
  descricao: string;
  dataInicio: string;
  dataFim: string;
  metaDias: number;
  dias: number;
  status: "No Prazo" | "Alerta" | "Crítico" | "Em Andamento";
}

export function calcProcessStageLeadTime(p: LactalisProcessItem, etapaNum: number): ProcessStageCalculation {
  let nome = "";
  let descricao = "";
  let dataInicio = "";
  let dataFim = "";
  let metaDias = 2.0;

  switch (etapaNum) {
    case 1:
      nome = "1. Emissão NF (EX0050) → Carregamento (EX0001)";
      descricao = "Faturamento e preparação da carga na planta";
      dataInicio = p.dataEmissaoNf;
      dataFim = p.dataCarregamentoReal || p.dataCarregamentoPrev || "";
      metaDias = p.modal === "Aéreo" ? 1.0 : 2.0;
      break;
    case 2:
      nome = "2. Carregamento (EX0001) → Desembaraço (EX0010)";
      descricao = "Trânsito interno rodoviário até terminal e parametrização aduaneira";
      dataInicio = p.dataCarregamentoReal || p.dataCarregamentoPrev || "";
      dataFim = p.dataDesembaraco || p.dataDueRegistro || p.dataCutOff || "";
      metaDias = 3.0;
      break;
    case 3:
      nome = "3. Desembaraço (EX0010) → ETD (Embarque)";
      descricao = "Desembaraço fiscal DU-E e partida / embarque internacional";
      dataInicio = p.dataDesembaraco || p.dataDueRegistro || p.dataCutOff || "";
      dataFim = p.dataEtd || "";
      metaDias = 3.0;
      break;
    case 4:
      nome = "4. ETD (Embarque) → ETA (Chegada)";
      descricao = "Viagem internacional marítima, rodoviária ou aérea";
      dataInicio = p.dataEtd || "";
      dataFim = p.dataEtaReal || p.dataEtaPrev || "";
      metaDias = p.modal === "Marítimo" ? 22.0 : p.modal === "Rodoviário" ? 5.0 : 2.0;
      break;
    case 5:
      nome = "5. ETA (Chegada) → Entrega Final";
      descricao = "Atracação, liberação alfandegária e entrega no destino";
      dataInicio = p.dataEtaReal || p.dataEtaPrev || "";
      dataFim = p.dataEntregaReal || "";
      metaDias = 2.0;
      break;
    default:
      nome = "Lead Time Total (NF → Entrega)";
      descricao = "Do faturamento inicial até a entrega final no importador";
      dataInicio = p.dataEmissaoNf;
      dataFim = p.dataEntregaReal || p.dataEtaReal || p.dataEtaPrev || p.dataEtd || "";
      metaDias = p.modal === "Marítimo" ? 28.0 : p.modal === "Rodoviário" ? 8.0 : 4.0;
  }

  let dias = 0;
  let status: "No Prazo" | "Alerta" | "Crítico" | "Em Andamento" = "Em Andamento";

  if (dataInicio && dataFim) {
    const t1 = new Date(dataInicio).getTime();
    const t2 = new Date(dataFim).getTime();
    if (!isNaN(t1) && !isNaN(t2)) {
      const diff = (t2 - t1) / (1000 * 60 * 60 * 24);
      if (diff >= 0) {
        dias = Number(diff.toFixed(1));
        status = dias <= metaDias ? "No Prazo" : dias <= metaDias * 1.3 ? "Alerta" : "Crítico";
      }
    }
  }

  return { etapaNum, nome, descricao, dataInicio, dataFim, metaDias, dias, status };
}

// 3. Helper para gerar Analytics Reativos e Completos de uma Etapa Específica de Lead Time
export interface StageAnalyticsResult {
  etapaNum: number | null;
  etapaNome: string;
  descricao: string;
  metaDias: number;
  diasMedios: number;
  compliancePercent: number;
  noPrazoCount: number;
  alertaCount: number;
  criticoCount: number;
  totalAvaliados: number;
  leadTimeTendencia: { mes: string; mesKey: string; maritimo: number; rodoviario: number; aereo: number; geral: number }[];
  leadTimeFaixas: { faixa: string; quantidade: number; percentual: number }[];
  leadTimePorPlanta: { planta: string; diasMedios: number; metaDias: number; status: "No Prazo" | "Alerta" | "Crítico"; embarques: number }[];
}

export function computeLeadTimeStageAnalytics(processos: LactalisProcessItem[], etapaNum: number | null): StageAnalyticsResult {
  if (!etapaNum) {
    // Visão Geral de Todas as Etapas (Lead Time Total)
    const procs = processos || [];
    const totalAvaliados = procs.length || 1;
    let noPrazo = 0;
    let alerta = 0;
    let critico = 0;
    const diffs: number[] = [];

    procs.forEach(p => {
      const lt = calcProcessTotalLeadTime(p);
      diffs.push(lt);
      const meta = p.modal === "Marítimo" ? 28.0 : p.modal === "Rodoviário" ? 8.0 : 4.0;
      if (lt <= meta) noPrazo++;
      else if (lt <= meta * 1.3) alerta++;
      else critico++;
    });

    const avg = diffs.length ? Number((diffs.reduce((a, b) => a + b, 0) / diffs.length).toFixed(1)) : 24.5;
    const comp = Number(((noPrazo / totalAvaliados) * 100).toFixed(1));

    // Faixas Gerais
    const faixasLt = { "< 5 dias": 0, "5 a 15 dias": 0, "16 a 30 dias": 0, "> 30 dias": 0 };
    procs.forEach(p => {
      const lt = calcProcessTotalLeadTime(p);
      if (lt < 5) faixasLt["< 5 dias"]++;
      else if (lt <= 15) faixasLt["5 a 15 dias"]++;
      else if (lt <= 30) faixasLt["16 a 30 dias"]++;
      else faixasLt["> 30 dias"]++;
    });

    const leadTimeFaixas = Object.entries(faixasLt).map(([faixa, qtd]) => ({
      faixa,
      quantidade: qtd,
      percentual: Number(((qtd / totalAvaliados) * 100).toFixed(1))
    }));

    // Tendência Mensal Geral
    const ltMesesMap: { [mesKey: string]: { maritimo: number[]; rodoviario: number[]; aereo: number[]; all: number[] } } = {};
    procs.forEach(p => {
      let mesKey = "2026-09";
      if (p.dataEmissaoNf && p.dataEmissaoNf.length >= 7) mesKey = p.dataEmissaoNf.substring(0, 7);
      if (!ltMesesMap[mesKey]) ltMesesMap[mesKey] = { maritimo: [], rodoviario: [], aereo: [], all: [] };
      const lt = calcProcessTotalLeadTime(p);
      ltMesesMap[mesKey].all.push(lt);
      if (p.modal === "Marítimo") ltMesesMap[mesKey].maritimo.push(lt);
      else if (p.modal === "Rodoviário") ltMesesMap[mesKey].rodoviario.push(lt);
      else ltMesesMap[mesKey].aereo.push(lt);
    });

    const leadTimeTendencia = Object.keys(ltMesesMap).sort().map(mesKey => {
      const [year, month] = mesKey.split("-");
      const d = new Date(parseInt(year), parseInt(month) - 1, 1);
      const label = isNaN(d.getTime()) ? mesKey : d.toLocaleDateString("pt-BR", { month: "short", year: "2-digit" }).replace(". ", "/");
      const item = ltMesesMap[mesKey];
      return {
        mes: label,
        mesKey: mesKey,
        maritimo: item.maritimo.length ? Number((item.maritimo.reduce((a, b) => a + b, 0) / item.maritimo.length).toFixed(1)) : 28.0,
        rodoviario: item.rodoviario.length ? Number((item.rodoviario.reduce((a, b) => a + b, 0) / item.rodoviario.length).toFixed(1)) : 7.5,
        aereo: item.aereo.length ? Number((item.aereo.reduce((a, b) => a + b, 0) / item.aereo.length).toFixed(1)) : 3.5,
        geral: item.all.length ? Number((item.all.reduce((a, b) => a + b, 0) / item.all.length).toFixed(1)) : 22.0
      };
    });

    // Lead Time por Planta Geral
    const plantaMap: { [planta: string]: { totalLt: number; count: number } } = {};
    procs.forEach(p => {
      const pl = p.planta.includes("-") ? p.planta.split("-")[1].trim() : p.planta;
      if (!plantaMap[pl]) plantaMap[pl] = { totalLt: 0, count: 0 };
      plantaMap[pl].totalLt += calcProcessTotalLeadTime(p);
      plantaMap[pl].count++;
    });

    const leadTimePorPlanta = Object.entries(plantaMap).map(([planta, v]) => {
      const dMed = Number((v.totalLt / (v.count || 1)).toFixed(1));
      return {
        planta,
        diasMedios: dMed,
        metaDias: 25.0,
        status: (dMed <= 25.0 ? "No Prazo" : dMed <= 30.0 ? "Alerta" : "Crítico") as "No Prazo" | "Alerta" | "Crítico",
        embarques: v.count
      };
    }).sort((a, b) => a.diasMedios - b.diasMedios);

    return {
      etapaNum: null,
      etapaNome: "Lead Time Total (Todas as Etapas)",
      descricao: "Consolidação de ponta a ponta do faturamento até a entrega final",
      metaDias: 25.0,
      diasMedios: avg,
      compliancePercent: comp,
      noPrazoCount: noPrazo,
      alertaCount: alerta,
      criticoCount: critico,
      totalAvaliados,
      leadTimeTendencia,
      leadTimeFaixas,
      leadTimePorPlanta
    };
  }

  // Analytics da Etapa Específica (1 a 5)
  const procs = processos || [];
  const totalAvaliados = procs.length || 1;
  const stageResults = procs.map(p => calcProcessStageLeadTime(p, etapaNum));
  
  const sample = stageResults[0] || { nome: `Etapa ${etapaNum}`, descricao: "", metaDias: 2.0 };
  const etapaNome = sample.nome;
  const descricao = sample.descricao;
  const metaDias = sample.metaDias;

  const validDiffs = stageResults.filter(s => s.dias > 0).map(s => s.dias);
  const diasMedios = validDiffs.length > 0 ? Number((validDiffs.reduce((a, b) => a + b, 0) / validDiffs.length).toFixed(1)) : metaDias;

  let noPrazoCount = 0;
  let alertaCount = 0;
  let criticoCount = 0;

  stageResults.forEach(s => {
    if (s.status === "No Prazo") noPrazoCount++;
    else if (s.status === "Alerta") alertaCount++;
    else criticoCount++;
  });

  const compliancePercent = Number(((noPrazoCount / totalAvaliados) * 100).toFixed(1));

  // Faixas adaptadas para a Etapa
  let faixasMap: { [faixa: string]: number } = {};
  if (etapaNum === 4) {
    // Viagem internacional marítima/rodo/aérea
    faixasMap = {
      "< 5 dias (Aéreo/Rodo)": 0,
      "5 a 15 dias (Rodo/Cabotagem)": 0,
      "16 a 25 dias (Marítimo Meta)": 0,
      "> 25 dias (Marítimo Desvio)": 0
    };
    stageResults.forEach(s => {
      const d = s.dias;
      if (d < 5) faixasMap["< 5 dias (Aéreo/Rodo)"]++;
      else if (d <= 15) faixasMap["5 a 15 dias (Rodo/Cabotagem)"]++;
      else if (d <= 25) faixasMap["16 a 25 dias (Marítimo Meta)"]++;
      else faixasMap["> 25 dias (Marítimo Desvio)"]++;
    });
  } else {
    // Etapas curtas de 1 a 3 dias de meta
    faixasMap = {
      "≤ 1.0 dia (Adiantado)": 0,
      "1.1 a 3.0 dias (Na Meta)": 0,
      "3.1 a 5.0 dias (Atenção)": 0,
      "> 5.0 dias (Crítico)": 0
    };
    stageResults.forEach(s => {
      const d = s.dias;
      if (d <= 1.0) faixasMap["≤ 1.0 dia (Adiantado)"]++;
      else if (d <= 3.0) faixasMap["1.1 a 3.0 dias (Na Meta)"]++;
      else if (d <= 5.0) faixasMap["3.1 a 5.0 dias (Atenção)"]++;
      else faixasMap["> 5.0 dias (Crítico)"]++;
    });
  }

  const leadTimeFaixas = Object.entries(faixasMap).map(([faixa, qtd]) => ({
    faixa,
    quantidade: qtd,
    percentual: Number(((qtd / totalAvaliados) * 100).toFixed(1))
  }));

  // Tendência Mensal específica da Etapa por Modal
  const stageMonthlyMap: { [mesKey: string]: { maritimo: number[]; rodoviario: number[]; aereo: number[]; all: number[] } } = {};
  procs.forEach(p => {
    let mesKey = "2026-09";
    if (p.dataEmissaoNf && p.dataEmissaoNf.length >= 7) mesKey = p.dataEmissaoNf.substring(0, 7);
    if (!stageMonthlyMap[mesKey]) stageMonthlyMap[mesKey] = { maritimo: [], rodoviario: [], aereo: [], all: [] };
    const s = calcProcessStageLeadTime(p, etapaNum);
    stageMonthlyMap[mesKey].all.push(s.dias);
    if (p.modal === "Marítimo") stageMonthlyMap[mesKey].maritimo.push(s.dias);
    else if (p.modal === "Rodoviário") stageMonthlyMap[mesKey].rodoviario.push(s.dias);
    else stageMonthlyMap[mesKey].aereo.push(s.dias);
  });

  const leadTimeTendencia = Object.keys(stageMonthlyMap).sort().map(mesKey => {
    const [year, month] = mesKey.split("-");
    const d = new Date(parseInt(year), parseInt(month) - 1, 1);
    const label = isNaN(d.getTime()) ? mesKey : d.toLocaleDateString("pt-BR", { month: "short", year: "2-digit" }).replace(". ", "/");
    const item = stageMonthlyMap[mesKey];
    return {
      mes: label,
      mesKey: mesKey,
      maritimo: item.maritimo.length ? Number((item.maritimo.reduce((a, b) => a + b, 0) / item.maritimo.length).toFixed(1)) : metaDias,
      rodoviario: item.rodoviario.length ? Number((item.rodoviario.reduce((a, b) => a + b, 0) / item.rodoviario.length).toFixed(1)) : Math.min(metaDias, 3),
      aereo: item.aereo.length ? Number((item.aereo.reduce((a, b) => a + b, 0) / item.aereo.length).toFixed(1)) : Math.min(metaDias, 1.5),
      geral: item.all.length ? Number((item.all.reduce((a, b) => a + b, 0) / item.all.length).toFixed(1)) : diasMedios
    };
  });

  // Desempenho por Fábrica na Etapa
  const plantaMap: { [planta: string]: { totalDias: number; count: number; meta: number } } = {};
  procs.forEach(p => {
    const pl = p.planta.includes("-") ? p.planta.split("-")[1].trim() : p.planta;
    if (!plantaMap[pl]) plantaMap[pl] = { totalDias: 0, count: 0, meta: metaDias };
    const s = calcProcessStageLeadTime(p, etapaNum);
    plantaMap[pl].totalDias += s.dias;
    plantaMap[pl].count++;
  });

  const leadTimePorPlanta = Object.entries(plantaMap).map(([planta, v]) => {
    const dMed = Number((v.totalDias / (v.count || 1)).toFixed(1));
    return {
      planta,
      diasMedios: dMed,
      metaDias: v.meta,
      status: (dMed <= v.meta ? "No Prazo" : dMed <= v.meta * 1.3 ? "Alerta" : "Crítico") as "No Prazo" | "Alerta" | "Crítico",
      embarques: v.count
    };
  }).sort((a, b) => a.diasMedios - b.diasMedios);

  return {
    etapaNum,
    etapaNome,
    descricao,
    metaDias,
    diasMedios,
    compliancePercent,
    noPrazoCount,
    alertaCount,
    criticoCount,
    totalAvaliados,
    leadTimeTendencia,
    leadTimeFaixas,
    leadTimePorPlanta
  };
}

