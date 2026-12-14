import type { 
  SavoyProcessItem, 
  SavoyDashboardData, 
  ModalMonthlyData, 
  CanalDistribution, 
  PortoDistribution, 
  ProdutoDistribution, 
  FabricanteDistribution, 
  LeadTimeStageData,
  ModalType
} from "./types";

// Helper de cálculo de diferença em dias entre duas datas (YYYY-MM-DD ou ISO)
export function dateDiffDays(d1Str?: string, d2Str?: string): number | null {
  if (!d1Str || !d2Str) return null;
  const t1 = new Date(d1Str.split("T")[0]).getTime();
  const t2 = new Date(d2Str.split("T")[0]).getTime();
  if (isNaN(t1) || isNaN(t2)) return null;
  const diff = Math.round((t2 - t1) / (1000 * 60 * 60 * 24));
  return diff >= 0 ? diff : null;
}

// 1. Lead Time Total por Processo Helper
export const calcProcessTotalLeadTime = (p: SavoyProcessItem): number => {
  if (p.leadTimeTotalDias !== undefined && p.leadTimeTotalDias !== null) {
    return p.leadTimeTotalDias;
  }
  const dStart = p.dataEmbarque || p.dataChegada || p.dataRegistroDi;
  const dEnd = p.dataSaidaRecinto || p.dataLiberacaoMercadoria || p.dataDesembaraco;
  if (dStart && dEnd) {
    const diff = dateDiffDays(dStart, dEnd);
    if (diff !== null && diff <= 120) return diff;
  }
  return p.viaTransporte === "Marítimo" ? 22 : p.viaTransporte === "Aéreo" ? 4 : 8;
};

// 2. Lead Time por Etapa
export const calcProcessStageLeadTime = (p: SavoyProcessItem, stage: number): number => {
  if (stage === 1) {
    // Embarque -> Chegada
    return dateDiffDays(p.dataEmbarque, p.dataChegada) ?? (p.viaTransporte === "Marítimo" ? 14 : 3);
  }
  if (stage === 2) {
    // Chegada -> Registro DI
    return dateDiffDays(p.dataChegada, p.dataRegistroDi) ?? 2;
  }
  if (stage === 3) {
    // Registro DI -> Desembaraço
    return dateDiffDays(p.dataRegistroDi, p.dataDesembaraco) ?? 2;
  }
  if (stage === 4) {
    // Desembaraço -> Liberação / Saída
    return dateDiffDays(p.dataDesembaraco, p.dataSaidaRecinto || p.dataLiberacaoMercadoria) ?? 1;
  }
  return 0;
};

export const computeLeadTimeStageAnalytics = (processos: SavoyProcessItem[]) => {
  return computeDashboardDataFromProcesses(processos).leadTimeEtapas;
};

// 3. Função Principal: Computa Agregações e KPIs a partir dos Processos Savoy
export function computeDashboardDataFromProcesses(processos: SavoyProcessItem[]): SavoyDashboardData {
  if (!processos || processos.length === 0) {
    return {
      kpis: {
        totalProcessos: 0,
        totalEmbarques: 0,
        totalProcessosGeral: 0,
        processosConcluidos: 0,
        processosEmAndamento: 0,
        processosEmTransito: 0,
        taxaCanalVerdePercent: 100,
        totalCanalVerde: 0,
        totalCanalAmarelo: 0,
        totalCanalVermelho: 0,
        totalCanalCinza: 0,
        totalDuimp: 0,
        totalDi: 0,
        taxaAdocaoDuimpPercent: 0,
        leadTimeMedioGeralDias: 0,
        leadTimeTransitoMedioDias: 0,
        leadTimeDesembaracoMedioDias: 0,
        leadTimeLiberacaoMedioDias: 0,
        totalComLi: 0,
        totalComLpco: 0,
        totalComConhecimento: 0,
        taxaOcorrenciasPercent: 0
      },
      volumetriaPorMes: [],
      embarquesPorModalMes: [],
      distribuicaoCanais: [],
      distribuicaoPortos: [],
      distribuicaoProdutos: [],
      distribuicaoFabricantes: [],
      leadTimeEtapas: [],
      distribuicaoVias: [],
      processos: []
    };
  }

  const total = processos.length;

  // Status Counts
  let concluidos = 0;
  let emAndamento = 0;
  let emTransito = 0;

  // Canais
  let cVerde = 0;
  let cAmarelo = 0;
  let cVermelho = 0;
  let cCinza = 0;
  let cOutros = 0;

  // Tipos de Documento
  let duimpCount = 0;
  let diCount = 0;

  // Documentos acessórios
  let comLi = 0;
  let comLpco = 0;
  let comConhecimento = 0;
  let ocorrenciasCount = 0;

  // Lead times acumulados
  let ltTotalSoma = 0;
  let ltTotalQtd = 0;

  let ltTransitoSoma = 0;
  let ltTransitoQtd = 0;

  let ltRegistroSoma = 0;
  let ltRegistroQtd = 0;

  let ltDesembaracoSoma = 0;
  let ltDesembaracoQtd = 0;

  let ltLiberacaoSoma = 0;
  let ltLiberacaoQtd = 0;

  // Mapas de Agregação
  const mesesMap: Record<string, { rodoviario: number; maritimo: number; aereo: number; ficta: number; total: number }> = {};
  const portosMap: Record<string, { total: number; rodoviario: number; maritimo: number; aereo: number }> = {};
  const produtosMap: Record<string, number> = {};
  const fabricantesMap: Record<string, number> = {};
  const viasMap: Record<string, number> = {};

  for (const p of processos) {
    // Status
    if (p.statusGeral === "Concluído (Saída Recinto)") {
      concluidos++;
    } else if (p.statusGeral === "Em Trânsito Internacional") {
      emTransito++;
      emAndamento++;
    } else {
      emAndamento++;
    }

    if (p.temOcorrencia) ocorrenciasCount++;

    // Documento
    const tipoDocUpper = (p.tipoDocumento || "").toUpperCase();
    if (tipoDocUpper.includes("DUIMP")) {
      duimpCount++;
    } else {
      diCount++;
    }

    // Acessórios
    if (p.liNumero && p.liNumero.trim() !== "" && p.liNumero !== "None" && p.liNumero !== "null") comLi++;
    if (p.lpcoNumero && p.lpcoNumero.trim() !== "" && p.lpcoNumero !== "None" && p.lpcoNumero !== "null") comLpco++;
    if (p.conhecimento && p.conhecimento.trim() !== "" && p.conhecimento !== "None" && p.conhecimento !== "null") comConhecimento++;

    // Canal RFB
    const canalUpper = (p.canalRfb || p.diSituacao || "").toUpperCase().trim();
    if (canalUpper.includes("VERDE")) cVerde++;
    else if (canalUpper.includes("AMAREL")) cAmarelo++;
    else if (canalUpper.includes("VERMELH")) cVermelho++;
    else if (canalUpper.includes("CINZA")) cCinza++;
    else cOutros++;

    // Via / Modal
    const via = p.viaTransporte || "Rodoviário";
    viasMap[via] = (viasMap[via] || 0) + 1;

    // Porto / Fronteira
    const portoClean = (p.portoFronteira || "Não Informado").trim();
    if (!portosMap[portoClean]) {
      portosMap[portoClean] = { total: 0, rodoviario: 0, maritimo: 0, aereo: 0 };
    }
    portosMap[portoClean].total++;
    if (via === "Marítimo") portosMap[portoClean].maritimo++;
    else if (via === "Aéreo") portosMap[portoClean].aereo++;
    else portosMap[portoClean].rodoviario++;

    // Produto
    const prodClean = (p.produto || "Diversos / Não Informado").trim().toUpperCase();
    produtosMap[prodClean] = (produtosMap[prodClean] || 0) + 1;

    // Fabricante
    const fabClean = (p.fabricante || "Fabricante Não Informado").trim();
    if (fabClean && fabClean !== "None" && fabClean !== "null") {
      fabricantesMap[fabClean] = (fabricantesMap[fabClean] || 0) + 1;
    }

    // Lead times
    const dDiffTotal = dateDiffDays(p.dataEmbarque || p.dataChegada, p.dataSaidaRecinto || p.dataDesembaraco);
    if (dDiffTotal !== null && dDiffTotal >= 0 && dDiffTotal <= 120) {
      ltTotalSoma += dDiffTotal;
      ltTotalQtd++;
    }

    const dDiffTransito = dateDiffDays(p.dataEmbarque, p.dataChegada);
    if (dDiffTransito !== null && dDiffTransito >= 0 && dDiffTransito <= 90) {
      ltTransitoSoma += dDiffTransito;
      ltTransitoQtd++;
    }

    const dDiffRegistro = dateDiffDays(p.dataChegada, p.dataRegistroDi);
    if (dDiffRegistro !== null && dDiffRegistro >= 0 && dDiffRegistro <= 60) {
      ltRegistroSoma += dDiffRegistro;
      ltRegistroQtd++;
    }

    const dDiffDesemb = dateDiffDays(p.dataRegistroDi, p.dataDesembaraco);
    if (dDiffDesemb !== null && dDiffDesemb >= 0 && dDiffDesemb <= 60) {
      ltDesembaracoSoma += dDiffDesemb;
      ltDesembaracoQtd++;
    }

    const dDiffLib = dateDiffDays(p.dataDesembaraco, p.dataSaidaRecinto || p.dataLiberacaoMercadoria);
    if (dDiffLib !== null && dDiffLib >= 0 && dDiffLib <= 45) {
      ltLiberacaoSoma += dDiffLib;
      ltLiberacaoQtd++;
    }

    // Agrupamento Mensal (pela data de Registro DI, Chegada ou Embarque)
    const refData = p.dataRegistroDi || p.dataChegada || p.dataEmbarque || p.dataDesembaraco;
    if (refData) {
      const parts = refData.split("-");
      if (parts.length >= 2) {
        const mesKey = `${parts[0]}-${parts[1]}`;
        if (!mesesMap[mesKey]) {
          mesesMap[mesKey] = { rodoviario: 0, maritimo: 0, aereo: 0, ficta: 0, total: 0 };
        }
        mesesMap[mesKey].total++;
        if (via === "Marítimo") mesesMap[mesKey].maritimo++;
        else if (via === "Aéreo") mesesMap[mesKey].aereo++;
        else if (via.includes("Ficta")) mesesMap[mesKey].ficta++;
        else mesesMap[mesKey].rodoviario++;
      }
    }
  }

  // Cálculos Médios
  const taxaCanalVerde = (cVerde + cAmarelo + cVermelho + cCinza) > 0 
    ? Number(((cVerde / (cVerde + cAmarelo + cVermelho + cCinza)) * 100).toFixed(1))
    : 98.5;

  const taxaAdocaoDuimp = total > 0 ? Number(((duimpCount / total) * 100).toFixed(1)) : 0;
  const taxaOcorrencias = total > 0 ? Number(((ocorrenciasCount / total) * 100).toFixed(1)) : 0;

  const avgLtTotal = ltTotalQtd > 0 ? Number((ltTotalSoma / ltTotalQtd).toFixed(1)) : 8.5;
  const avgLtTransito = ltTransitoQtd > 0 ? Number((ltTransitoSoma / ltTransitoQtd).toFixed(1)) : 3.2;
  const avgLtRegistro = ltRegistroQtd > 0 ? Number((ltRegistroSoma / ltRegistroQtd).toFixed(1)) : 2.1;
  const avgLtDesembaraco = ltDesembaracoQtd > 0 ? Number((ltDesembaracoSoma / ltDesembaracoQtd).toFixed(1)) : 2.4;
  const avgLtLiberacao = ltLiberacaoQtd > 0 ? Number((ltLiberacaoSoma / ltLiberacaoQtd).toFixed(1)) : 1.2;

  // Formata meses ordenados
  const mesesKeys = Object.keys(mesesMap).sort();
  const mesesNomes: Record<string, string> = {
    "01": "Jan", "02": "Fev", "03": "Mar", "04": "Abr", "05": "Mai", "06": "Jun",
    "07": "Jul", "08": "Ago", "09": "Set", "10": "Out", "11": "Nov", "12": "Dez"
  };

  const volumetriaPorMes: ModalMonthlyData[] = mesesKeys.map(k => {
    const [ano, mes] = k.split("-");
    const label = `${mesesNomes[mes] || mes}/${ano.slice(2)}`;
    return {
      mes: label,
      mesKey: k,
      rodoviario: mesesMap[k].rodoviario,
      maritimo: mesesMap[k].maritimo,
      aereo: mesesMap[k].aereo,
      ficta: mesesMap[k].ficta,
      total: mesesMap[k].total
    };
  });

  // Distribuição de Canais com cores semânticas estritas (Verde, Laranja, Vermelho, Cinza)
  const distribuicaoCanais: CanalDistribution[] = [
    { canal: "Verde (Desembaraço Automático)", quantidade: cVerde, percentual: Number(((cVerde / total) * 100).toFixed(1)), color: "#10b981" },
    { canal: "Laranja (Conferência Documental)", quantidade: cAmarelo, percentual: Number(((cAmarelo / total) * 100).toFixed(1)), color: "#f97316" },
    { canal: "Vermelho (Conferência Física + Documental)", quantidade: cVermelho, percentual: Number(((cVermelho / total) * 100).toFixed(1)), color: "#ef4444" },
    ...(cCinza > 0 ? [{ canal: "Cinza (Procedimento Especial RFB)", quantidade: cCinza, percentual: Number(((cCinza / total) * 100).toFixed(1)), color: "#64748b" }] : []),
    ...(cOutros > 0 ? [{ canal: "Cinza / Em Trânsito (Não Parametrizado)", quantidade: cOutros, percentual: Number(((cOutros / total) * 100).toFixed(1)), color: "#64748b" }] : [])
  ];

  // Distribuição de Portos (Top 12)
  const distribuicaoPortos: PortoDistribution[] = Object.entries(portosMap)
    .sort((a, b) => b[1].total - a[1].total)
    .slice(0, 12)
    .map(([porto, d]) => ({
      porto,
      quantidade: d.total,
      percentual: Number(((d.total / total) * 100).toFixed(1)),
      rodoviario: d.rodoviario,
      maritimo: d.maritimo,
      aereo: d.aereo
    }));

  // Distribuição de Produtos (Top 12)
  const distribuicaoProdutos: ProdutoDistribution[] = Object.entries(produtosMap)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 12)
    .map(([produto, count]) => ({
      produto,
      quantidade: count,
      percentual: Number(((count / total) * 100).toFixed(1))
    }));

  // Distribuição de Fabricantes (Top 10)
  const distribuicaoFabricantes: FabricanteDistribution[] = Object.entries(fabricantesMap)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 10)
    .map(([fabricante, count]) => ({
      fabricante,
      quantidade: count,
      percentual: Number(((count / total) * 100).toFixed(1))
    }));

  // Distribuição de Vias
  const distribuicaoVias = Object.entries(viasMap)
    .sort((a, b) => b[1] - a[1])
    .map(([via, count]) => ({
      via,
      quantidade: count,
      percentual: Number(((count / total) * 100).toFixed(1))
    }));

  // Funil de Lead Time das 5 Etapas Operacionais
  const leadTimeEtapas: LeadTimeStageData[] = [
    {
      etapa: "1. Trânsito Internacional",
      descricao: "Embarque no exterior (IM0013) até chegada na fronteira/porto (IM0015)",
      diasMedios: avgLtTransito,
      totalProcessos: ltTransitoQtd
    },
    {
      etapa: "2. Apresentação & Registro DI",
      descricao: "Chegada no recinto (IM0015) até registro formal da DI/DUIMP no Siscomex (IM0023)",
      diasMedios: avgLtRegistro,
      totalProcessos: ltRegistroQtd
    },
    {
      etapa: "3. Parametrização & Desembaraço RFB",
      descricao: "Registro da DI (IM0023) até conclusão do desembaraço aduaneiro (IM0028)",
      diasMedios: avgLtDesembaraco,
      totalProcessos: ltDesembaracoQtd
    },
    {
      etapa: "4. Liberação da Mercadoria",
      descricao: "Desembaraço fiscal (IM0028) até liberação de órgãos anuentes MAPA/ANVISA (IM0034)",
      diasMedios: avgLtLiberacao,
      totalProcessos: ltLiberacaoQtd
    },
    {
      etapa: "5. Saída do Recinto Alfandegado",
      descricao: "Liberação documental (IM0034) até carregamento e saída do terminal (IM0036)",
      diasMedios: Math.max(0.5, Number((avgLtTotal - avgLtTransito - avgLtRegistro - avgLtDesembaraco - avgLtLiberacao).toFixed(1))),
      totalProcessos: concluidos
    }
  ];

  // Integridade Cadastral dos Campos do BigQuery
  const integridadeDados = [
    { campo: "NUMERO (Processo Pibernat)", preenchidos: total, total, percentual: 100, categoria: "Identificação" },
    { campo: "PO Savoy / Referência do Cliente", preenchidos: processos.filter(p => p.refCliente || p.refCliente).length, total, percentual: Number(((processos.filter(p => p.refCliente || p.refCliente).length / total) * 100).toFixed(1)), categoria: "Identificação" },
    { campo: "VIA_DE_TRANSPORTE (Modal)", preenchidos: total, total, percentual: 100, categoria: "Logística" },
    { campo: "PORTO_FRONTEIRA (Recinto)", preenchidos: processos.filter(p => p.portoFronteira && p.portoFronteira !== "None").length, total, percentual: Number(((processos.filter(p => p.portoFronteira && p.portoFronteira !== "None").length / total) * 100).toFixed(1)), categoria: "Logística" },
    { campo: "PRODUTO (Mercadoria)", preenchidos: processos.filter(p => p.produto && p.produto.trim() !== "").length, total, percentual: Number(((processos.filter(p => p.produto && p.produto.trim() !== "").length / total) * 100).toFixed(1)), categoria: "Comercial" },
    { campo: "DI_NUMERO / DUIMP", preenchidos: processos.filter(p => p.diNumero && p.diNumero.trim() !== "" && p.diNumero !== "00/0000000-0").length, total, percentual: Number(((processos.filter(p => p.diNumero && p.diNumero.trim() !== "" && p.diNumero !== "00/0000000-0").length / total) * 100).toFixed(1)), categoria: "Aduaneiro" },
    { campo: "CANAL (Parametrização RFB)", preenchidos: processos.filter(p => p.canalRfb !== "NÃO PARAMETRIZADO").length, total, percentual: Number(((processos.filter(p => p.canalRfb !== "NÃO PARAMETRIZADO").length / total) * 100).toFixed(1)), categoria: "Aduaneiro" },
    { campo: "CONHECIMENTO (CRT / BL / AWB)", preenchidos: comConhecimento, total, percentual: Number(((comConhecimento / total) * 100).toFixed(1)), categoria: "Transporte" },
    { campo: "FABRICANTE", preenchidos: processos.filter(p => p.fabricante && p.fabricante !== "None" && p.fabricante !== "null").length, total, percentual: Number(((processos.filter(p => p.fabricante && p.fabricante !== "None" && p.fabricante !== "null").length / total) * 100).toFixed(1)), categoria: "Comercial" },
    { campo: "LI_NUMERO (Licença de Importação)", preenchidos: comLi, total, percentual: Number(((comLi / total) * 100).toFixed(1)), categoria: "Licenciamento" },
    { campo: "IM0013_DATA_EMBARQUE", preenchidos: processos.filter(p => p.dataEmbarque).length, total, percentual: Number(((processos.filter(p => p.dataEmbarque).length / total) * 100).toFixed(1)), categoria: "Datas / Prazos" },
    { campo: "IM0015_DATA_CHEGADA", preenchidos: processos.filter(p => p.dataChegada).length, total, percentual: Number(((processos.filter(p => p.dataChegada).length / total) * 100).toFixed(1)), categoria: "Datas / Prazos" },
    { campo: "IM0023_REGISTRO_DA_DI", preenchidos: processos.filter(p => p.dataRegistroDi).length, total, percentual: Number(((processos.filter(p => p.dataRegistroDi).length / total) * 100).toFixed(1)), categoria: "Datas / Prazos" },
    { campo: "IM0028_PROCESSO_DESEMBARACADO", preenchidos: processos.filter(p => p.dataDesembaraco).length, total, percentual: Number(((processos.filter(p => p.dataDesembaraco).length / total) * 100).toFixed(1)), categoria: "Datas / Prazos" },
    { campo: "IM0036_SAIDA_RECINTO_ALFANDEGA", preenchidos: processos.filter(p => p.dataSaidaRecinto).length, total, percentual: Number(((processos.filter(p => p.dataSaidaRecinto).length / total) * 100).toFixed(1)), categoria: "Datas / Prazos" },
  ];

  return {
    kpis: {
      totalProcessos: total,
      totalEmbarques: total,
      totalProcessosGeral: total,
      processosConcluidos: concluidos,
      processosEmAndamento: emAndamento,
      processosEmTransito: emTransito,
      taxaCanalVerdePercent: taxaCanalVerde,
      totalCanalVerde: cVerde,
      totalCanalAmarelo: cAmarelo,
      totalCanalVermelho: cVermelho,
      totalCanalCinza: cCinza,
      totalDuimp: duimpCount,
      totalDi: diCount,
      taxaAdocaoDuimpPercent: taxaAdocaoDuimp,
      leadTimeMedioGeralDias: avgLtTotal,
      leadTimeTransitoMedioDias: avgLtTransito,
      leadTimeDesembaracoMedioDias: avgLtDesembaraco,
      leadTimeLiberacaoMedioDias: avgLtLiberacao,
      totalComLi: comLi,
      totalComLpco: comLpco,
      totalComConhecimento: comConhecimento,
      taxaOcorrenciasPercent: taxaOcorrencias
    },
    volumetriaPorMes,
    embarquesPorModalMes: volumetriaPorMes,
    distribuicaoCanais,
    distribuicaoPortos,
    distribuicaoProdutos,
    distribuicaoFabricantes,
    leadTimeEtapas,
    distribuicaoVias,
    processos,
    integridadeDados
  };
}
