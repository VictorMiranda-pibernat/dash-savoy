import { BigQuery } from "@google-cloud/bigquery";
import type { 
  LactalisProcessItem, 
  LactalisDashboardData, 
  ModalType, 
  OtdStatus, 
  DdlStatus, 
  DocStatus, 
  ProcessStatus,
} from "./types";
import { generateMockLactalisData } from "./mockLactalisData";
import { computeDashboardDataFromProcesses } from "./analyticsUtils";
export { computeDashboardDataFromProcesses };

export interface BigQueryConfig {
  projectId: string;
  dataset: string;
  table: string;
  location?: string;
  credentialsJson?: string;
}

function getBigQueryClient(config: BigQueryConfig): BigQuery {
  const executionProject = process.env.GOOGLE_CLOUD_PROJECT || process.env.BQ_EXEC_PROJECT || "qualidade-poc";
  const options: any = {
    projectId: executionProject,
  };

  if (config.credentialsJson) {
    try {
      options.credentials = JSON.parse(config.credentialsJson);
    } catch (e) {
      console.warn("⚠️ Não foi possível fazer parse do BQ_CREDENTIALS_JSON, usando ADC padrão.");
    }
  }

  if (config.location) {
    options.location = config.location;
  }

  return new BigQuery(options);
}

// Converte formatos de data do BigQuery (Date, string DD/MM/YYYY, ISO) para YYYY-MM-DD
function parseBqDate(val: any): string {
  if (!val || val === "None" || val === "nan" || val === "null") return "";
  if (typeof val === "string") {
    const s = val.trim();
    if (s.includes("/")) {
      const parts = s.split(" ")[0].split("/");
      if (parts.length === 3) {
        const d = parts[0].padStart(2, "0");
        const m = parts[1].padStart(2, "0");
        const y = parts[2];
        return `${y}-${m}-${d}`;
      }
    }
    return s.split("T")[0].split(" ")[0];
  }
  if (val.value && typeof val.value === "string") return parseBqDate(val.value);
  if (val instanceof Date) return val.toISOString().split("T")[0];
  return String(val);
}

// Converte valores numéricos com suporte a formato BR (1.234,56 ou 1234,56) e US (1234.56)
function parseBqNumber(val: any, fallback = 0): number {
  if (val === null || val === undefined || val === "" || val === "None" || val === "nan") return fallback;
  if (typeof val === "number") return isNaN(val) ? fallback : val;
  let str = String(val).trim();
  if (str.includes(",") && str.includes(".")) {
    str = str.replace(/\./g, "").replace(",", ".");
  } else if (str.includes(",")) {
    str = str.replace(",", ".");
  }
  const n = parseFloat(str);
  return isNaN(n) ? fallback : n;
}

interface ParsedViewExpenses {
  totalBrl: number;
  totalPagoBrl: number;
  freteIntBrl: number;
  freteLocBrl: number;
  taxasBrl: number;
  estadiasBrl: number;
  comissariaBrl: number;
  importadorBrl: number;
  administrativoBrl: number;
  itens: any[];
}

// Processa as colunas de despesas lançadas diretamente na view do processo LACTALIS_FCOMEX_EXPO
function parseViewExpenses(row: any, processId: string): ParsedViewExpenses {
  const rawDesp = String(row.DESPESAS || '').trim();
  const rawVal = String(row.VALOR || '').trim();
  const rawValLiq = String(row.VALOR_LIQUIDO || '').trim();
  const rawResp = String(row.RESPONSABILIDADES || '').trim();
  const rawDataPg = String(row.DATA_PAGAMENTO || '').trim();
  const rawSit = String(row.SITUACAO || '').trim();

  const nomes = rawDesp ? rawDesp.split(',').map(s => s.trim()) : [];
  const valores = rawVal ? rawVal.split(',').map(s => {
    const clean = s.trim();
    return parseFloat(clean) || 0;
  }) : [];
  const valoresLiq = rawValLiq ? rawValLiq.split(',').map(s => {
    const clean = s.trim();
    return parseFloat(clean) || 0;
  }) : [];
  const resps = rawResp ? rawResp.split(',').map(s => s.trim()) : [];
  const datas = rawDataPg ? rawDataPg.split(',').map(s => parseBqDate(s.trim())) : [];
  const situacoes = rawSit ? rawSit.split(',').map(s => s.trim()) : [];

  const maxLen = Math.max(nomes.length, valores.length);
  const itens: any[] = [];
  let totalBrl = 0;
  let totalPagoBrl = 0;
  let freteIntBrl = 0;
  let freteLocBrl = 0;
  let taxasBrl = 0;
  let estadiasBrl = 0;
  let comissariaBrl = 0;
  let importadorBrl = 0;
  let administrativoBrl = 0;

  for (let i = 0; i < maxLen; i++) {
    const nome = nomes[i] || `Despesa ${i + 1}`;
    const val = valores[i] !== undefined && valores[i] > 0 ? valores[i] : (valoresLiq[i] || 0);
    const valLiq = valoresLiq[i] !== undefined && valoresLiq[i] > 0 ? valoresLiq[i] : val;
    const resp = resps[i] || resps[0] || 'Comissária';
    const dataPg = datas[i] || datas[0] || '';
    const sit = situacoes[i] || situacoes[0] || 'Não informado';
    const sitL = sit.toLowerCase();
    const isCancelado = sitL.includes('cancel');

    itens.push({
      id: `${processId}-DSP-${i + 1}`,
      codigo: `DE0${400 + (i * 15) % 500}`,
      despesa: nome,
      responsabilidade: resp,
      formaPagamento: 'Boleto Bancário',
      valorRs: Number(val.toFixed(2)),
      valorLiquido: Number(valLiq.toFixed(2)),
      dataPagamento: dataPg,
      situacao: sit
    });

    // Despesa cancelada aparece na listagem, mas não compõe totais
    if (isCancelado) continue;

    totalBrl += val;
    if (sitL === 'pago' || sitL.includes('liquid')) {
      totalPagoBrl += valLiq;
    }

    const respLower = resp.toLowerCase();
    if (respLower.includes('import')) importadorBrl += val;
    else if (respLower.includes('admin')) administrativoBrl += val;
    else comissariaBrl += val;

    const nomeL = nome.toLowerCase();
    if (nomeL.includes('frete') && (nomeL.includes('internac') || nomeL.includes('marit') || nomeL.includes('aereo'))) {
      freteIntBrl += val;
    } else if (nomeL.includes('frete') && (nomeL.includes('local') || nomeL.includes('rodov') || nomeL.includes('coleta') || nomeL.includes('interno'))) {
      freteLocBrl += val;
    } else if (nomeL.includes('estadia') || nomeL.includes('demurrage') || nomeL.includes('detention') || nomeL.includes('freetime')) {
      estadiasBrl += val;
    } else {
      taxasBrl += val;
    }
  }

  // Se houver frete na coluna FRETE / FRETE_VALOR_TOTAL da view e não constar discriminado nos itens
  const freteBq = parseBqNumber(row.FRETE_VALOR_TOTAL || row.FRETE || 0);
  if (freteBq > 0 && freteIntBrl === 0) {
    freteIntBrl = freteBq;
    totalBrl += freteBq;
    itens.unshift({
      id: `${processId}-DSP-FRT`,
      codigo: 'DE0010',
      despesa: 'Frete (FRETE_VALOR_TOTAL da view)',
      responsabilidade: 'Comissária',
      formaPagamento: '-',
      valorRs: Number(freteBq.toFixed(2)),
      valorLiquido: Number(freteBq.toFixed(2)),
      dataPagamento: '',
      situacao: 'Não informado'
    });
  }

  return {
    totalBrl: Number(totalBrl.toFixed(2)),
    totalPagoBrl: Number(totalPagoBrl.toFixed(2)),
    freteIntBrl: Number(freteIntBrl.toFixed(2)),
    freteLocBrl: Number(freteLocBrl.toFixed(2)),
    taxasBrl: Number(taxasBrl.toFixed(2)),
    estadiasBrl: Number(estadiasBrl.toFixed(2)),
    comissariaBrl: Number(comissariaBrl.toFixed(2)),
    importadorBrl: Number(importadorBrl.toFixed(2)),
    administrativoBrl: Number(administrativoBrl.toFixed(2)),
    itens
  };
}

// Padroniza país soberano individual de destino (eliminando agrupação "América Latina" e corrigindo codificação)
function normalizeCountryName(rawCountry: string, refText: string, filial: string): string {
  let s = String(rawCountry || "").trim();
  s = s.replace(/[\ufffd\uFFFD]/g, ""); // Remove caracteres corrompidos
  const su = s.toUpperCase();
  const ref = String(refText || "").toUpperCase();

  if (su.includes("ESTADOS") || su.includes("USA") || su.includes("UNITED") || ref.includes("-EB") || ref.includes("-TRI") || ref.includes("-LAG") || ref.includes("-KAR") || ref.includes("-LOI")) {
    return "Estados Unidos";
  }
  if (su.includes("URUG") || ref.includes("-URU") || ref.includes("PARMALAT URUGUAY")) {
    return "Uruguai";
  }
  if (su.includes("CHIL") || ref.includes("-CHI") || ref.includes("CODIGUA")) {
    return "Chile";
  }
  if (su.includes("PARAG") || ref.includes("-PAR") || ref.includes("-PY")) {
    return "Paraguai";
  }
  if (su.includes("ARGENT") || ref.includes("-ARG")) {
    return "Argentina";
  }
  if (su.includes("COL") || su.includes("BIA") || ref.includes("-CRE") || ref.includes("CRESTLINE") || ref.includes("COLOMBIA")) {
    return "Colômbia";
  }
  if (su.includes("HOND") || ref.includes("HONDURAS") || ref.includes("HON")) {
    return "Honduras";
  }
  if (su.includes("DOMINIC") || su.includes("REP") || ref.includes("DOMINICANA") || ref.includes("REP DOM")) {
    return "República Dominicana";
  }
  if (su.includes("PANAM") || ref.includes("PANAMA")) {
    return "Panamá";
  }
  if (su.includes("FRAN") || ref.includes("FRANCE")) {
    return "França";
  }
  if (su.includes("ESPAN") || ref.includes("SPAIN")) {
    return "Espanha";
  }
  if (su.includes("PERU") || ref.includes("-PER")) {
    return "Peru";
  }
  if (su.includes("MEXIC") || ref.includes("-MEX")) {
    return "México";
  }
  if (su.includes("BAIX") || su.includes("HOLAND") || su.includes("NETHERLAND")) {
    return "Países Baixos (Holanda)";
  }
  if (su.includes("ARAB") || su.includes("SAUDI")) {
    return "Arábia Saudita";
  }
  if (su.includes("EQUADOR") || su.includes("ECUADOR")) {
    return "Equador";
  }
  if (su.includes("EGITO") || su.includes("EGYPT")) {
    return "Egito";
  }
  if (ref.includes("-CAC")) {
    return "República Dominicana";
  }
  if (s && s !== "None" && s !== "nan" && s !== "null" && s !== "América Latina" && s !== "Destino Não Informado") {
    return s;
  }
  return filial === "FZI" ? "Uruguai" : "Estados Unidos";
}

// Limpa e padroniza nomes de clientes/importadores corporativos legítimos (evita atribuir o exportador Lactalis do Brasil como cliente)
function resolveClientName(row: any, paisDestino: string, rawRef: string): string {
  const ref = rawRef.toUpperCase();

  // 1. Procura candidatos legítimos de importador na linha
  const candidates = [
    row.due_importador_nome_agg,
    row.proc_importador_nome,
    row.proc_importador_apelido,
    row.IMPORTADOR_NOME
  ];

  for (const raw of candidates) {
    if (!raw) continue;
    const s = String(raw).trim();
    const su = s.toUpperCase();
    if (s === "" || s === "None" || s === "nan" || s === "null" || su.includes("LACTALIS DO BRASIL") || su.includes("ITAMBÉ") || su.includes("ITAMBE")) {
      continue;
    }
    if (su.includes("PARMALAT URUGUAY") || su.includes("PARMALAT URUGUAI")) return "Parmalat Uruguay S.R.L.";
    if (su.includes("AGROCOMERCIAL CODIGUA") || su.includes("CODIGUA")) return "Agrocomercial Codigua SPA";
    if (su.includes("TRIUNFO")) return "Triunfo Specialty Foods Corp.";
    if (su.includes("EXPRESS PROVISIONS") || su.includes("E B EXPRESS")) return "E.B. Express Provisions Inc.";
    if (su.includes("LACTALIS CENTRAL") || su.includes("CENTRAL AMERICA")) return "Lactalis Central America SAS";
    if (su.includes("LACTALIS PARAGUAY") || su.includes("PARMALAT PARAGUAY")) return "Lactalis Paraguay S.A.";
    if (su.includes("LACTALIS DELI") || su.includes("LACTALIS AMERICAN")) return "Lactalis Deli, Inc.";
    if (su.includes("KAROUN")) return "Karoun Dairies LLC";
    if (su.includes("LOIA FOODS")) return "Loia Foods II Import & Export LLC";
    if (su.includes("CRESTLINE")) return "Crestline Global Ventures SAS";
    if (su.includes("ARLA FOODS") || su.includes("ARLA")) return "Arla Foods Ingredientes S.A.";
    if (su.includes("INDEGA")) return "Indega S.A.";
    if (su.includes("TECMA ARIES")) return "Tecma Aries";
    if (su.includes("SERAC")) return "Serac France";
    if (su.includes("ULMA")) return "Ulma Packaging";
    if (su.includes("TODO IMPORT")) return "Distribuidora Todo Import Vzla CA";
    if (su.includes("SANULAC")) return "Sanulac Nutrición México S.A.";
    if (su.includes("FELIPE MOTTA")) return "Felipe Motta S.A.";
    return s.split(" ").map(w => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase()).join(" ");
  }

  // 2. Se não veio pelo importador direto, identificar pelo sufixo oficial da PO / Referência FComex
  if (ref.includes("-CRE") || ref.includes("CRESTLINE")) return "Crestline Global Ventures SAS";
  if (ref.includes("-TRI") || ref.includes("TRIUNFO")) return "Triunfo Specialty Foods Corp.";
  if (ref.includes("-EB") || ref.includes("EXPRESS PROVISIONS")) return "E.B. Express Provisions Inc.";
  if (ref.includes("-LAG") || ref.includes("LACTALIS DELI") || ref.includes("AMERICAN GROUP")) return "Lactalis Deli, Inc.";
  if (ref.includes("-KAR") || ref.includes("KAROUN")) return "Karoun Dairies LLC";
  if (ref.includes("-LOI") || ref.includes("LOIA")) return "Loia Foods II Import & Export LLC";
  if (ref.includes("-CAC") || ref.includes("CENTRAL AMERICA")) return "Lactalis Central America SAS";
  if (ref.includes("-CHI") || ref.includes("CODIGUA")) return "Agrocomercial Codigua SPA";
  if (ref.includes("-URU") || ref.includes("PARMALAT URUGUAY")) return "Parmalat Uruguay S.R.L.";
  if (ref.includes("-PAR") || ref.includes("-PY") || ref.includes("PARAGUAY")) return "Lactalis Paraguay S.A.";
  if (ref.includes("-VEN") || ref.includes("TODO IMPORT")) return "Distribuidora Todo Import Vzla CA";
  if (ref.includes("ARLA")) return "Arla Foods Ingredientes S.A.";
  if (ref.includes("INDEGA")) return "Indega S.A.";
  if (ref.includes("TECM")) return "Tecma Aries";
  if (ref.includes("SERAC")) return "Serac France";
  if (ref.includes("ULMA")) return "Ulma Packaging";

  // 3. Inferência por país de destino conhecido
  if (paisDestino === "Uruguai") return "Parmalat Uruguay S.R.L.";
  if (paisDestino === "Chile") return "Agrocomercial Codigua SPA";
  if (paisDestino === "Paraguai") return "Lactalis Paraguay S.A.";
  if (paisDestino === "Estados Unidos") return "Lactalis Deli, Inc.";
  if (paisDestino === "Colômbia") return "Crestline Global Ventures SAS";
  if (paisDestino === "Honduras" || paisDestino === "República Dominicana" || paisDestino === "Panamá") return "Lactalis Central America SAS";
  if (paisDestino === "Venezuela") return "Distribuidora Todo Import Vzla CA";

  return paisDestino ? `Importador ${paisDestino}` : "Cliente Internacional Lactalis";
}

// Mapeia uma linha bruta (enriquecida via BigQuery) para o modelo LactalisProcessItem
function mapRowToProcessItem(row: any, index: number): LactalisProcessItem {
  // ID Único do Processo
  const id = row.PROCESSO_ID || row.ID || row.PROCESSO_NR || row.REFERENCIA_AGENCIAMENTO || `LAC-${1000 + index}`;

  // Referências FComex / Siscomex
  const rawClientRef = String(row.REFERENCIA_CLIENTE || row.PO_CLIENTE || "").trim();
  const rawAgenciamento = String(row.REFERENCIA_AGENCIAMENTO || "").trim();
  const rawProcNr = String(row.PROCESSO_NR || "").trim();

  let referenciaLace = "";
  let poCliente = "";

  if (rawClientRef.toUpperCase().includes("LACE") || rawClientRef.toUpperCase().includes("CAC")) {
    referenciaLace = rawClientRef.includes(",") ? rawClientRef.split(",")[0].trim() : rawClientRef;
    poCliente = rawProcNr || rawAgenciamento || "PO Não Informada";
  } else if (rawAgenciamento.toUpperCase().includes("LACE") || rawAgenciamento.toUpperCase().includes("CAC")) {
    referenciaLace = rawAgenciamento;
    poCliente = rawProcNr || rawClientRef || "PO Não Informada";
  } else {
    referenciaLace = rawProcNr || rawAgenciamento || `LAC-${202600 + index}`;
    poCliente = rawClientRef || row.NR_PO || "PO Não Informada";
  }

  // Identificação da Filial Pibernat (FZI: Foz do Iguaçu vs RGD: Rio Grande)
  const procNrRaw = String(row.PROCESSO_NR || row.REFERENCIA_AGENCIAMENTO || "").toUpperCase();
  const unidOpRaw = String(row.UNIDADE_OPERACIONAL || "").toUpperCase();
  const filial: "FZI" | "RGD" = (procNrRaw.startsWith("RGD") || unidOpRaw.includes("RIO GRANDE")) ? "RGD" : "FZI";

  if (poCliente.includes(",") && !poCliente.toUpperCase().includes("CAC")) {
    poCliente = poCliente.split(",")[0].trim();
  }

  // Identificação de DLV (Declaração de Liberação Veterinária / Ficta)
  const prodRaw = String(row.PRODUTO || "").toUpperCase();
  const resumoRaw = String(row.RESUMO_MERCADORIA || "").toUpperCase();
  const servicoRaw = String(row.SERVICO || "").toUpperCase();
  const modalRawUpper = String(row.MODAL || row.MODAL_TRANSPORTE || "").toUpperCase();
  const poUpper = String(poCliente || "").toUpperCase();
  const refUpper = String(rawClientRef || "").toUpperCase();

  const isDlv = (
    modalRawUpper.includes("FICTA") ||
    servicoRaw.includes("FICTA") ||
    prodRaw.includes("DLV") ||
    resumoRaw.includes("DLV") ||
    poUpper.startsWith("DLV") ||
    refUpper.startsWith("DLV")
  );
  const tipoProcesso: "Embarque" | "DLV" = isDlv ? "DLV" : "Embarque";

  // Identificação Precisa do País de Destino Individual (Sem agrupar em América Latina)
  const rawCountry = row.due_pais_destino_agg || row.proc_pais_destino_nome || row.PAIS || row.PAIS_DESTINO || "";
  const rawRefText = `${poCliente} ${rawProcNr} ${rawAgenciamento} ${rawClientRef} ${prodRaw} ${resumoRaw}`;
  const paisDestino = normalizeCountryName(rawCountry, rawRefText, filial);

  // Normalização Precisa do Cliente / Importador (nunca atribuir o exportador Lactalis do Brasil como cliente)
  const cliente = resolveClientName(row, paisDestino, rawRefText);

  // Planta Exportadora Lactalis
  let planta = row.PLANTA_EXPORTADORA || row.EXPORTADOR_FANTASIA || row.CLIENTE_FAT_FANTASIA || row.PLANTA_NOME || "Planta Lactalis";
  if (planta.includes("0027-70") || planta.toLowerCase().includes("teutonia")) planta = "Teutônia (RS)";
  else if (planta.includes("0010-03") || planta.toLowerCase().includes("sete lagoas")) planta = "Sete Lagoas (MG)";
  else if (planta.includes("0089-72")) planta = "Sete Lagoas II (MG)";
  else if (planta.includes("0018-89") || planta.toLowerCase().includes("ijuí") || planta.toLowerCase().includes("ijui")) planta = "Ijuí (RS)";
  else if (planta.includes("0005-38") || planta.toLowerCase().includes("pará de minas") || planta.toLowerCase().includes("para de minas")) planta = "Pará de Minas (MG)";
  else if (planta.includes("0090-06")) planta = "Pará de Minas II (MG)";
  else if (planta.includes("0017-06") || planta.toLowerCase().includes("carambei")) planta = "Carambeí (PR)";
  else if (planta.includes("0029-31") || planta.toLowerCase().includes("santa rosa")) planta = "Santa Rosa (RS)";
  else if (planta.includes("0083-87") || planta.toLowerCase().includes("araras")) planta = "Araras (SP)";
  else if (planta.includes("0009-98") || planta.toLowerCase().includes("pouso alto")) planta = "Pouso Alto (MG)";
  else if (planta.includes("0008-07") || planta.toLowerCase().includes("antônio carlos") || planta.toLowerCase().includes("antonio carlos")) planta = "Antônio Carlos (MG)";
  else if (planta.includes("0093-59") || planta.toLowerCase().includes("goiânia") || planta.toLowerCase().includes("goiania")) planta = "Goiânia (GO)";
  else if (planta.includes("0019-60") || planta.toLowerCase().includes("três de maio") || planta.toLowerCase().includes("tres de maio")) planta = "Três de Maio (RS)";

  const plantaCnpj = row.EXPORTADOR_CNPJ || row.CLIENTE_FAT_CNPJ || row.CLIENTE_CNPJ || "";

  // Modal de Transporte (Marítimo vs Rodoviário vs Aéreo) - Respeita fielmente a via da tabela / processo
  let modal: ModalType = "Marítimo";
  const modalRaw = String(row.MODAL || row.MODAL_TRANSPORTE || row.proc_via_transporte || "").trim().toLowerCase();
  const unidOp = String(row.UNIDADE_OPERACIONAL || "").toLowerCase();
  const viaId = Number(row.proc_via_transporte_id || row.via_transporte_id || 0);

  if (
    modalRaw.includes("aer") || 
    modalRaw.includes("aér") || 
    viaId === 4 || 
    procNrRaw.startsWith("VCP") || 
    procNrRaw.startsWith("GRU") || 
    procNrRaw.startsWith("AER") || 
    unidOp.includes("guarulhos") || 
    unidOp.includes("viracopos")
  ) {
    modal = "Aéreo";
  } else if (
    modalRaw.includes("mar") || 
    viaId === 1 || 
    procNrRaw.startsWith("RGDE") || 
    procNrRaw.startsWith("STSE") || 
    unidOp.includes("rio grande") || 
    unidOp.includes("santos") || 
    Boolean(row.DEADLINE_VGM) || 
    Boolean(row.CE_MERCANTE_DATA)
  ) {
    modal = "Marítimo";
  } else if (
    modalRaw.includes("rodo") || 
    viaId === 7 || 
    procNrRaw.startsWith("FZIE") || 
    unidOp.includes("foz")
  ) {
    modal = "Rodoviário";
  } else {
    modal = filial === "FZI" ? "Rodoviário" : "Marítimo";
  }

  // Produto & Pesos
  const produto = (row.PRODUTO && row.PRODUTO !== "None" && row.PRODUTO !== "nan" && row.PRODUTO !== "") 
    ? row.PRODUTO 
    : (row.RESUMO_MERCADORIA && row.RESUMO_MERCADORIA !== "None" && row.RESUMO_MERCADORIA !== "" ? row.RESUMO_MERCADORIA : "Lácteo Diverso");
  
  const sku = row.SKU_CODIGO || row.SKU || `SKU-${index + 1}`;
  
  const pesoLiquidoKg = parseBqNumber(
    row.PESO_LIQUIDO || row.due_total_peso_liquido_agg || row.proc_total_peso_liquido || row.PESO_LIQUIDO_PLANILHA || row.PESO_BRUTO, 
    0
  );
  const pesoLiquidoTon = Number((pesoLiquidoKg / 1000).toFixed(2));

  // Valores Financeiros (FOB USD e Moeda Nacional R$)
  const valorFobUsd = parseBqNumber(
    row.VMLE || row.due_total_valor_le_agg || row.proc_total_valor_le || row.VALOR_USD || row.VMCV, 
    0
  );
  const valorFobBrl = parseBqNumber(
    row.VALOR_RS || row.due_total_valor_real_agg || row.proc_total_valor_cv, 
    0
  );

  // Preço por kg ($/kg e R$/kg)
  const precoKgUsd = pesoLiquidoKg > 0 && valorFobUsd > 0 ? Number((valorFobUsd / pesoLiquidoKg).toFixed(2)) : 0;
  const precoKgBrl = pesoLiquidoKg > 0 && valorFobBrl > 0 ? Number((valorFobBrl / pesoLiquidoKg).toFixed(2)) : 0;

  // Despesas Operacionais Totais e Detalhamento da View e/ou Tabela Enriquecida
  const parsedViewDsp = parseViewExpenses(row, id);

  const dspFromQuery = parseBqNumber(
    row.total_despesas_brl || 
    row.DESPESAS_TOTAIS_BRL || 
    row.TOTAL_DESPESAS || 
    row.VALOR_DESPESAS || 
    0
  );

  const despesasOperacionaisBrl = Math.max(dspFromQuery, parsedViewDsp.totalBrl);
  
  const freteInternacionalBrl = Math.max(
    parseBqNumber(row.frete_internacional_brl || row.FRETE_INTERNACIONAL_BRL || row.FRETE_INTERNACIONAL || row.FRETE_INT || row.FRETE_MARITIMO || 0),
    parsedViewDsp.freteIntBrl
  );
  
  const freteLocalBrl = Math.max(
    parseBqNumber(row.frete_local_brl || row.FRETE_LOCAL_BRL || row.FRETE_LOCAL || row.FRETE_RODOVIARIO || row.FRETE_INTERNO || 0),
    parsedViewDsp.freteLocBrl
  );
  
  const taxasLocaisBrl = Math.max(
    parseBqNumber(row.taxas_locais_brl || row.TAXAS_LOCAIS_BRL || row.TAXAS_LOCAIS || row.TAXAS_PORTUARIAS || row.THC || row.TAXAS || 0),
    parsedViewDsp.taxasBrl
  );
  
  const estadiasDetentionBrl = Math.max(
    parseBqNumber(row.estadias_detention_brl || row.ESTADIAS_DETENTION_BRL || row.ESTADIAS || row.DEMURRAGE || row.DETENTION || 0),
    parsedViewDsp.estadiasBrl
  );

  const qtdDespesas = Math.max(
    parseBqNumber(row.qtd_despesas || row.QTD_DESPESAS, 0),
    parsedViewDsp.itens.length
  );

  const despesasAprovadasBrl = Math.max(
    parseBqNumber(row.despesas_aprovadas_brl, 0),
    0
  );

  const despesasPagasBrl = Math.max(
    parseBqNumber(row.despesas_pagas_brl, 0),
    parsedViewDsp.totalPagoBrl
  );

  const despesasComissariaBrl = Math.max(
    parseBqNumber(row.despesas_comissaria_brl, 0),
    parsedViewDsp.comissariaBrl
  );

  const despesasImportadorBrl = Math.max(
    parseBqNumber(row.despesas_importador_brl, 0),
    parsedViewDsp.importadorBrl
  );

  const despesasAdministrativoBrl = Math.max(
    parseBqNumber(row.despesas_administrativo_brl, 0),
    parsedViewDsp.administrativoBrl
  );

  // Lista de Itens Detalhados de Despesas (Aba Despesas do Processo)
  let despesasItens: any[] = [];
  if (Array.isArray(row.despesas_itens) && row.despesas_itens.length > 0) {
    despesasItens = row.despesas_itens.map((it: any) => {
      const respRaw = String(it.responsabilidade || "").toLowerCase();
      const responsabilidade = respRaw.includes("import") ? "Importador" : respRaw.includes("admin") ? "Administrativo" : "Comissária";
      
      const formaRaw = String(it.forma_pagamento || "").toLowerCase();
      let formaPagamento = "Boleto Bancário";
      if (formaRaw.includes("dinheiro")) formaPagamento = "Dinheiro";
      else if (formaRaw.includes("dep")) formaPagamento = "Depósito Bancário";
      else if (formaRaw.includes("transf")) formaPagamento = "Transferência";
      else if (it.forma_pagamento && it.forma_pagamento !== "None" && it.forma_pagamento !== "nan") formaPagamento = it.forma_pagamento;

      const sitRaw = String(it.situacao || "").trim();
      let situacao = "Pendente";
      if (sitRaw.toLowerCase().includes("pago") || sitRaw.toLowerCase().includes("liquid")) situacao = "Pago";
      else if (sitRaw.toLowerCase().includes("aprov")) situacao = "Aprovado";
      else if (sitRaw.toLowerCase().includes("cancel")) situacao = "Cancelado";
      else if (sitRaw && sitRaw !== "None" && sitRaw !== "nan") situacao = sitRaw;

      return {
        id: it.id,
        codigo: it.codigo && it.codigo !== "None" ? it.codigo : "DE-DIV",
        despesa: it.despesa || "Despesa Operacional",
        dataCadastro: parseBqDate(it.data_cadastro),
        dataVencimento: parseBqDate(it.data_vencimento),
        fornecedor: it.fornecedor && it.fornecedor !== "nan" && it.fornecedor !== "None" ? it.fornecedor : undefined,
        contaFornecedor: it.conta_fornecedor && it.conta_fornecedor !== "nan" && it.conta_fornecedor !== "None" ? it.conta_fornecedor : undefined,
        responsabilidade,
        formaPagamento,
        valorRs: parseBqNumber(it.valor_rs),
        valorLiquido: parseBqNumber(it.valor_liquido || it.valor_rs),
        dataPagamento: parseBqDate(it.data_pagamento || it.data_cadastro),
        situacao,
        aprovacao: it.aprovacao && it.aprovacao !== "nan" && it.aprovacao !== "None" ? it.aprovacao : undefined
      };
    });
  }

  // Se não houver itens da tabela agregada mas a view tiver despesas, usamos os itens parsed da view
  if (despesasItens.length === 0 && parsedViewDsp.itens.length > 0) {
    despesasItens = parsedViewDsp.itens;
  }

  // Datas & Marcos Operacionais Baseados nos Campos Oficiais FComex / BigQuery
  const dataEmissaoNf = parseBqDate(row.REALIZACAO_EX0050_RECEBIMENTO_NOTA_FISCAL || row.DATA_PRODUCAO || row.DATA_SOLICITACAO || row.PROCESSO_ABERTURA);
  const dataCarregamentoPrev = parseBqDate(row.PREVISAO_CARREGAMENTO || row.REALIZACAO_EX0001_PREVISAO_CARREGAMENTO || row.DATA_CARREGAMENTO_PREV);
  const dataCarregamentoReal = parseBqDate(row.REALIZACAO_ST0001_ABERTURA_DE_PROCESSO || row.PREVISAO_CARREGAMENTO);
  const dataBooking = parseBqDate(row.DATA_BOOKING || row.DUE_DATA_REGISTRO);
  const dataCutOff = parseBqDate(row.DEADLINE_DOCUMENTAL || row.DEADLINE_VGM || row.DEADLINE_IMO);
  const dataEtd = parseBqDate(row.PREVISAO_EMBARQUE || row.ETD || row.DATA_ETD_REAL);
  const dataEtaPrev = parseBqDate(row.PREVISAO_CHEGADA || row.ETA || row.DATA_ETA_PREV);
  const dataEtaReal = parseBqDate(row.DATA_ETA_REAL || row.PREVISAO_CHEGADA || row.ETA);
  const dataEntregaReal = dataEtaReal;
  const dataDesembaraco = parseBqDate(row.REALIZACAO_EX0010_PARAMETRIZACAO_PROCESSO || row.DESEMBARACO_DATA);

  // Data Alvo de SLA (OTD)
  let dataSlaAlvo = parseBqDate(row.DATA_SOLICITACAO || row.PREVISAO_CHEGADA || row.DATA_ETA_PREV);
  if (!dataSlaAlvo) {
    const dataRefInicio = dataCarregamentoReal || dataCarregamentoPrev || dataEmissaoNf;
    if (dataRefInicio) {
      const dInicio = new Date(dataRefInicio).getTime();
      const slaDias = modal === "Rodoviário" ? 25 : modal === "Aéreo" ? 10 : 45;
      dataSlaAlvo = new Date(dInicio + slaDias * 24 * 60 * 60 * 1000).toISOString().split("T")[0];
    }
  }

  const dataSolicitacaoCliente = dataSlaAlvo || dataEmissaoNf;

  // OTD Status
  let otdStatus: OtdStatus = "No Prazo";
  let otdDiasDiferenca = 0;
  const dataComparacaoEntrega = dataEntregaReal || dataEtaPrev;

  if (dataComparacaoEntrega && dataSlaAlvo) {
    const dEntrega = new Date(dataComparacaoEntrega).getTime();
    const dSla = new Date(dataSlaAlvo).getTime();
    otdDiasDiferenca = Math.round((dEntrega - dSla) / (1000 * 60 * 60 * 24));
    otdStatus = otdDiasDiferenca <= 2 ? "No Prazo" : "Atrasado";
  } else if (!dataComparacaoEntrega && dataEtd) {
    otdStatus = "Em Trânsito";
  } else {
    otdStatus = "No Prazo";
  }

  // DDL Cut-off Status
  let ddlStatus: DdlStatus = "Cumprido";
  if (dataCutOff && dataCarregamentoReal) {
    const dCut = new Date(dataCutOff).getTime();
    const dCarr = new Date(dataCarregamentoReal).getTime();
    ddlStatus = dCarr <= dCut ? "Cumprido" : "Expirado";
  } else {
    ddlStatus = "Cumprido";
  }

  // Documentos (BL / AWB / CRT)
  const tipoDocumento: "BL" | "AWB" | "CRT" = modal === "Aéreo" ? "AWB" : modal === "Rodoviário" ? "CRT" : "BL";
  const dueSituacao = (row.due_situacao_agg || row.DUE_SITUACAO || "").toLowerCase();
  let docStatus: DocStatus = "Emitido";
  if (dueSituacao.includes("averbada") || dueSituacao.includes("desembaraçada") || row.SITUACAO_PROCESSO === "Faturado") {
    docStatus = "Enviado ao Cliente";
  } else if (dueSituacao.includes("elaboração") || dueSituacao.includes("pendên")) {
    docStatus = "Em Revisão";
  } else if (!row.DUE && !row.due_numero_agg) {
    docStatus = "Pendente";
  }

  const dataEmissaoDoc = parseBqDate(row.due_data_registro_agg || row.DUE_DATA_REGISTRO || dataDesembaraco || dataEtd);
  let docAgingDias = 0;
  if (docStatus === "Pendente" || docStatus === "Em Revisão") {
    const refData = dataEmissaoDoc ? new Date(dataEmissaoDoc).getTime() : Date.now();
    docAgingDias = Math.max(0, Math.round((Date.now() - refData) / (1000 * 60 * 60 * 24)));
  }

  // Ocorrências e Canais RFB
  const canal = (row.due_canal_agg || row.CANAL || "").toUpperCase().trim();
  const situacaoProcesso = (row.SITUACAO_PROCESSO || "").trim();
  
  let temOcorrencia = false;
  let motivoOcorrencia: string | undefined = undefined;
  let categoriaOcorrencia: any = "Nenhuma";

  if (canal === "VERMELHO") {
    temOcorrencia = true;
    motivoOcorrencia = "Parametrização RFB: Canal Vermelho (Conferência Física e Documental)";
    categoriaOcorrencia = "Retenção Alfandegária";
  } else if (canal === "LARANJA") {
    temOcorrencia = true;
    motivoOcorrencia = "Parametrização RFB: Canal Laranja (Conferência Documental)";
    categoriaOcorrencia = "Divergência Documental";
  } else if (canal === "CINZA") {
    temOcorrencia = true;
    motivoOcorrencia = "Parametrização RFB: Canal Cinza (Procedimento Especial de Controle)";
    categoriaOcorrencia = "Retenção Alfandegária";
  } else if (dueSituacao.includes("pendência") || dueSituacao.includes("pendencia")) {
    temOcorrencia = true;
    motivoOcorrencia = "DU-E com Pendência Administrativa de Desembaraço";
    categoriaOcorrencia = "Retenção Alfandegária";
  } else if (dueSituacao.includes("cancelada")) {
    temOcorrencia = true;
    motivoOcorrencia = "DU-E Cancelada no Siscomex";
    categoriaOcorrencia = "Divergência Documental";
  } else if (situacaoProcesso === "Reaberto") {
    temOcorrencia = true;
    motivoOcorrencia = "Processo Reaberto para Retificação Operacional";
    categoriaOcorrencia = "Divergência Documental";
  } else if (situacaoProcesso === "Cancelado") {
    temOcorrencia = true;
    motivoOcorrencia = "Processo de Exportação Cancelado";
    categoriaOcorrencia = "Divergência Documental";
  }

  // Status Geral
  let statusGeral: ProcessStatus = "Em Trânsito";
  const sitProc = (row.SITUACAO_PROCESSO || "").toLowerCase();
  if (sitProc.includes("faturado") || dataEntregaReal) statusGeral = "Entregue";
  else if (sitProc.includes("aberto") && !dataEtd) statusGeral = "Em Carregamento";
  else if (dueSituacao.includes("desembaraçada") || dueSituacao.includes("averbada")) statusGeral = "Desembaraçado";
  else if (dataEtd) statusGeral = "Em Trânsito";
  else statusGeral = "Aguardando Embarque";

  const dueNumeroFinal = row.due_numero_agg || (row.DUE && row.DUE !== "None" && row.DUE !== "nan" && row.DUE !== "" ? row.DUE : undefined);

  return {
    id,
    referenciaLace,
    poCliente,
    cliente,
    paisDestino,
    planta,
    plantaCnpj,
    modal,
    produto,
    sku,
    pesoLiquidoKg,
    pesoLiquidoTon,
    valorFobUsd,
    valorFobBrl: valorFobBrl > 0 ? valorFobBrl : undefined,
    precoKgUsd,
    precoKgBrl: precoKgBrl > 0 ? precoKgBrl : undefined,
    despesasOperacionaisBrl,
    freteInternacionalBrl,
    freteLocalBrl,
    taxasLocaisBrl,
    estadiasDetentionBrl,
    qtdDespesas,
    despesasPagasBrl,
    despesasAprovadasBrl,
    despesasComissariaBrl,
    despesasImportadorBrl,
    despesasAdministrativoBrl,
    despesasItens,
    isDlv,
    tipoProcesso,
    dataEmissaoNf,
    dataCarregamentoPrev,
    dataCarregamentoReal,
    dataBooking,
    dataCutOff,
    dataEtd,
    dataEtaPrev,
    dataEtaReal,
    dataEntregaReal,
    dataSolicitacaoCliente,
    otdStatus,
    otdDiasDiferenca,
    ddlStatus,
    tipoDocumento,
    numeroDocumento: dueNumeroFinal,
    dataEmissaoDoc,
    docStatus,
    docAgingDias,
    temOcorrencia,
    motivoOcorrencia,
    categoriaOcorrencia,
    descricaoOcorrencia: row.RESUMO_MERCADORIA || undefined,
    agenteCargas: row.UNIDADE_OPERACIONAL || "Pibernat Logística",
    armadorTransportador: row.ANALISTA_RESPONSAVEL || "Equipe Lactalis",
    statusGeral,
    portoOrigem: row.UNIDADE_OPERACIONAL || undefined,
    portoDestino: paisDestino,
    dueNumero: dueNumeroFinal,
    dueSituacao: row.due_situacao_agg || (row.DUE_SITUACAO && row.DUE_SITUACAO !== "None" ? row.DUE_SITUACAO : undefined),
    canalRfb: row.due_canal_agg || (row.CANAL && row.CANAL !== "None" ? row.CANAL : undefined),
    chaveNfe: row.NOTAS_EXPORTACAO_CHAVE_CONCAT && row.NOTAS_EXPORTACAO_CHAVE_CONCAT !== "None" ? row.NOTAS_EXPORTACAO_CHAVE_CONCAT : undefined,
    dataDesembaraco,
    dataDueRegistro: parseBqDate(row.due_data_registro_agg || row.DUE_DATA_REGISTRO),
    valorRs: valorFobBrl,
    filial,
  };
}

// Serviço Singleton para Cache e Busca no BigQuery
export class LactalisBigQueryService {
  private static cachedData: LactalisDashboardData | null = null;
  private static lastFetchTime: number = 0;
  private static isFetching: boolean = false;
  private static isUsingMockFallback: boolean = false;

  public static async fetchDashboardData(forceRefresh = false): Promise<{ data: LactalisDashboardData; fromBigQuery: boolean }> {
    const config: BigQueryConfig = {
      projectId: process.env.BQ_PROJECT_ID || "warehouse-pibernat",
      dataset: process.env.BQ_DATASET || "Clientes_expo",
      table: process.env.BQ_TABLE || "LACTALIS_FCOMEX_EXPO",
      location: process.env.BQ_LOCATION || "southamerica-east1",
      credentialsJson: process.env.BQ_CREDENTIALS_JSON
    };

    const cacheTtlMs = (parseInt(process.env.REFRESH_INTERVAL_HOURS || "1", 10) || 1) * 3600 * 1000;
    const isCacheValid = this.cachedData && (Date.now() - this.lastFetchTime < cacheTtlMs);

    if (!forceRefresh && isCacheValid && this.cachedData) {
      return { data: this.cachedData, fromBigQuery: !this.isUsingMockFallback };
    }

    if (this.isFetching && this.cachedData) {
      return { data: this.cachedData, fromBigQuery: !this.isUsingMockFallback };
    }

    this.isFetching = true;

    try {
      console.log(`📡 Consultando BigQuery Enriquecido (View LACTALIS + DU-E + Processos)...`);
      const bigquery = getBigQueryClient(config);
      
      const enrichedQuery = `
        WITH dues_agg AS (
          SELECT 
            processo_id,
            ARRAY_AGG(d.numero IGNORE NULLS ORDER BY d.data_registro DESC)[SAFE_OFFSET(0)] AS due_numero,
            ARRAY_AGG(d.situacao IGNORE NULLS ORDER BY d.data_registro DESC)[SAFE_OFFSET(0)] AS due_situacao,
            ARRAY_AGG(d.canal IGNORE NULLS ORDER BY d.data_registro DESC)[SAFE_OFFSET(0)] AS due_canal,
            ARRAY_AGG(d.pais_destino_nome IGNORE NULLS ORDER BY d.data_registro DESC)[SAFE_OFFSET(0)] AS due_pais_destino,
            ARRAY_AGG(d.importador_nome IGNORE NULLS ORDER BY d.data_registro DESC)[SAFE_OFFSET(0)] AS due_importador_nome,
            ARRAY_AGG(d.data_registro IGNORE NULLS ORDER BY d.data_registro DESC)[SAFE_OFFSET(0)] AS due_data_registro,
            SUM(COALESCE(d.total_valor_le, 0)) AS due_total_valor_le,
            SUM(COALESCE(d.total_valor_real, 0)) AS due_total_valor_real,
            SUM(COALESCE(d.total_peso_liquido, 0)) AS due_total_peso_liquido
          FROM \`${config.projectId}.fcomex_exportacao.dues\` d
          GROUP BY processo_id
        ),
        despesas_agg AS (
          SELECT 
            processo_id,
            COUNT(id) AS qtd_despesas,
            ROUND(SUM(CASE WHEN LOWER(COALESCE(situacao_descricao, '')) NOT LIKE '%cancelad%' THEN COALESCE(valor_real, valor_liquido, valor_bruto, 0) ELSE 0 END), 2) AS total_despesas_brl,
            ROUND(SUM(CASE WHEN LOWER(COALESCE(situacao_descricao, '')) IN ('pago', 'liquidado') THEN COALESCE(valor_liquido, valor_real, 0) ELSE 0 END), 2) AS despesas_pagas_brl,
            ROUND(SUM(CASE WHEN LOWER(COALESCE(situacao_descricao, '')) IN ('aprovado', 'aprovada') THEN COALESCE(valor_real, valor_liquido, 0) ELSE 0 END), 2) AS despesas_aprovadas_brl,
            ROUND(SUM(CASE WHEN LOWER(COALESCE(responsabilidade, '')) LIKE '%comiss%' AND LOWER(COALESCE(situacao_descricao, '')) NOT LIKE '%cancelad%' THEN COALESCE(valor_real, valor_liquido, 0) ELSE 0 END), 2) AS despesas_comissaria_brl,
            ROUND(SUM(CASE WHEN LOWER(COALESCE(responsabilidade, '')) LIKE '%import%' AND LOWER(COALESCE(situacao_descricao, '')) NOT LIKE '%cancelad%' THEN COALESCE(valor_real, valor_liquido, 0) ELSE 0 END), 2) AS despesas_importador_brl,
            ROUND(SUM(CASE WHEN LOWER(COALESCE(responsabilidade, '')) LIKE '%admin%' AND LOWER(COALESCE(situacao_descricao, '')) NOT LIKE '%cancelad%' THEN COALESCE(valor_real, valor_liquido, 0) ELSE 0 END), 2) AS despesas_administrativo_brl,
            ARRAY_AGG(STRUCT(
              id,
              COALESCE(despesa_codigo_interno, 'DE-DIV') AS codigo,
              nome AS despesa,
              CAST(data_cadastro AS STRING) AS data_cadastro,
              CAST(data_vencimento AS STRING) AS data_vencimento,
              COALESCE(NULLIF(fornecedor_fantasia, 'nan'), NULLIF(fornecedor_razaosocial, 'nan'), NULLIF(fornecedor, 'nan')) AS fornecedor,
              NULLIF(conta_fornecedor, 'nan') AS conta_fornecedor,
              COALESCE(NULLIF(responsabilidade, 'None'), 'Comissária') AS responsabilidade,
              COALESCE(NULLIF(forma_pagamento, 'None'), 'Boleto Bancário') AS forma_pagamento,
              COALESCE(valor_real, valor_bruto, 0) AS valor_rs,
              COALESCE(valor_liquido, valor_real, valor_bruto, 0) AS valor_liquido,
              CAST(COALESCE(data_aprovacao, data_recebimento, data_vencimento, data_cadastro) AS STRING) AS data_pagamento,
              COALESCE(situacao_descricao, 'Pendente') AS situacao,
              NULLIF(analista_aprovacao_nome, 'nan') AS aprovacao
            ) ORDER BY data_cadastro DESC) AS despesas_itens
          FROM \`${config.projectId}.fcomex_exportacao.despesas\`
          GROUP BY processo_id
        )
        SELECT 
          l.*,
          p.data_abertura AS proc_data_abertura,
          p.pais_destino_nome AS proc_pais_destino_nome,
          p.importador_nome AS proc_importador_nome,
          p.importador_apelido AS proc_importador_apelido,
          p.via_transporte AS proc_via_transporte,
          p.via_transporte_id AS proc_via_transporte_id,
          p.total_valor_le AS proc_total_valor_le,
          p.total_valor_cv AS proc_total_valor_cv,
          p.total_peso_liquido AS proc_total_peso_liquido,
          
          d.due_numero AS due_numero_agg,
          d.due_situacao AS due_situacao_agg,
          d.due_canal AS due_canal_agg,
          d.due_pais_destino AS due_pais_destino_agg,
          d.due_importador_nome AS due_importador_nome_agg,
          d.due_data_registro AS due_data_registro_agg,
          d.due_total_valor_le AS due_total_valor_le_agg,
          d.due_total_valor_real AS due_total_valor_real_agg,
          d.due_total_peso_liquido AS due_total_peso_liquido_agg,

          dsp.qtd_despesas,
          dsp.total_despesas_brl,
          dsp.despesas_pagas_brl,
          dsp.despesas_aprovadas_brl,
          dsp.despesas_comissaria_brl,
          dsp.despesas_importador_brl,
          dsp.despesas_administrativo_brl,
          dsp.despesas_itens

        FROM \`${config.projectId}.${config.dataset}.${config.table}\` l
        LEFT JOIN \`${config.projectId}.fcomex_exportacao.processos\` p 
          ON CAST(p.processo_id AS STRING) = CAST(l.PROCESSO_ID AS STRING)
        LEFT JOIN dues_agg d 
          ON CAST(d.processo_id AS STRING) = CAST(l.PROCESSO_ID AS STRING)
        LEFT JOIN despesas_agg dsp 
          ON CAST(dsp.processo_id AS STRING) = CAST(l.PROCESSO_ID AS STRING)
        WHERE (
          p.data_abertura >= '2026-05-01' OR
          l.PROCESSO_ABERTURA >= '2026-05-01' OR
          l.REALIZACAO_ST0001_ABERTURA_DE_PROCESSO >= '2026-05-01' OR
          (p.data_abertura IS NULL AND l.PROCESSO_ABERTURA IS NULL AND l.REALIZACAO_ST0001_ABERTURA_DE_PROCESSO IS NULL AND (
            l.REALIZACAO_EX0050_RECEBIMENTO_NOTA_FISCAL >= '2026-05-01' OR
            l.PREVISAO_CARREGAMENTO >= '2026-05-01' OR
            l.ETD >= '2026-05-01'
          ))
        )
        ORDER BY COALESCE(p.data_abertura, l.PROCESSO_ABERTURA, l.REALIZACAO_ST0001_ABERTURA_DE_PROCESSO, l.REALIZACAO_EX0050_RECEBIMENTO_NOTA_FISCAL) DESC
        LIMIT 5000
      `;

      let rows: any[];
      try {
        const [result] = await bigquery.query({ query: enrichedQuery, location: config.location });
        rows = result;
      } catch (locErr: any) {
        console.warn("⚠️ Tentando consulta BigQuery sem location ou fallback simples...", locErr.message);
        try {
          const [result] = await bigquery.query({ query: enrichedQuery });
          rows = result;
        } catch (innerErr: any) {
          console.warn("⚠️ Fallback para query direta da tabela LACTALIS_FCOMEX_EXPO...");
          const [result] = await bigquery.query({ 
            query: `SELECT * FROM \`${config.projectId}.${config.dataset}.${config.table}\` 
                    WHERE (PROCESSO_ABERTURA >= '2026-05-01' OR REALIZACAO_ST0001_ABERTURA_DE_PROCESSO >= '2026-05-01' OR REALIZACAO_EX0050_RECEBIMENTO_NOTA_FISCAL >= '2026-05-01' OR ETD >= '2026-05-01')
                    LIMIT 5000` 
          });
          rows = result;
        }
      }

      console.log(`✅ BigQuery respondeu com ${rows.length} registros com sucesso!`);

      if (rows && rows.length > 0) {
        // Mapeia e garante o filtro estrito de corte (apenas processos iniciados a partir de 01/05/2026)
        const processos = rows
          .map((row: any, idx: number) => mapRowToProcessItem(row, idx))
          .filter(p => {
            const dRef = p.dataEmissaoNf || p.dataCarregamentoReal || p.dataCarregamentoPrev || p.dataEtd || p.dataDueRegistro;
            if (dRef && dRef < "2026-05-01") return false;
            return true;
          });

        const dashboardData = computeDashboardDataFromProcesses(processos);
        
        this.cachedData = dashboardData;
        this.lastFetchTime = Date.now();
        this.isUsingMockFallback = false;
        this.isFetching = false;
        
        return { data: dashboardData, fromBigQuery: true };
      } else {
        console.warn("⚠️ Tabela do BigQuery retornou 0 linhas para o filtro de corte. Usando mock determinístico.");
      }
    } catch (error: any) {
      console.error("⚠️ Erro ao consultar BigQuery:", error.message || error);
      console.log("ℹ️ Mantendo operação através do mock determinístico Lactalis.");
    }

    // Fallback para Mock se der erro de autenticação ou indisponibilidade
    this.cachedData = generateMockLactalisData();
    this.lastFetchTime = Date.now();
    this.isUsingMockFallback = true;
    this.isFetching = false;

    return { data: this.cachedData, fromBigQuery: false };
  }
}
