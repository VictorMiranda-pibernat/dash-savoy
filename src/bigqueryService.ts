import { BigQuery } from "@google-cloud/bigquery";
import type { 
  PmiProcessItem, 
  PmiDashboardData, 
  ModalType, 
  CanalRfbType, 
  ProcessStatus 
} from "./types";
import { generateMockPmiData } from "./mockPmiData";
import { computeDashboardDataFromProcesses, dateDiffDays } from "./analyticsUtils";
import { FOLLOW_PMI_MAP } from "./followPmiData";
export { computeDashboardDataFromProcesses };

export interface BigQueryConfig {
  projectId: string;
  dataset: string;
  table: string;
  location?: string;
  credentialsJson?: string;
}

function getBigQueryClient(config: BigQueryConfig): BigQuery {
  // O job deve executar no projeto da aplicação (qualidade-poc) para ter permissão de bigquery.jobs.create,
  // enquanto lê os dados de warehouse-pibernat.Clientes_impo.PMI_FCOMEX_IMPO
  let executionProject = (process.env.GOOGLE_CLOUD_PROJECT || process.env.BQ_EXEC_PROJECT || "qualidade-poc").trim();
  if (executionProject.includes(" ")) {
    executionProject = "qualidade-poc";
  }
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

  if (config.location && !config.location.includes(" ")) {
    options.location = config.location.trim();
  }

  return new BigQuery(options);
}

// Converte formatos de data do BigQuery (Date, Timestamp object, string DD/MM/YYYY, ISO) para YYYY-MM-DD
export function parseBqDate(val: any): string {
  if (!val || val === "None" || val === "nan" || val === "null" || val === "") return "";
  if (val.value && typeof val.value === "string") return parseBqDate(val.value);
  if (val instanceof Date) return val.toISOString().split("T")[0];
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
  return String(val);
}

// Normaliza a Via de Transporte
function normalizeVia(rawVia: any): ModalType {
  const s = String(rawVia || "").trim().toUpperCase();
  if (s.includes("RODOV")) return "Rodoviário";
  if (s.includes("MARIT")) return "Marítimo";
  if (s.includes("AER")) return "Aéreo";
  if (s.includes("FICTA")) return "Entrada/Saída Ficta";
  return "Rodoviário";
}

// Identifica a Filial Operacional da Pibernat a partir do número do processo ou do porto
function resolveFilial(numero: string, porto: string): string {
  const num = String(numero || "").trim().toUpperCase();
  const prt = String(porto || "").trim().toUpperCase();

  if (num.startsWith("SBJ") || prt.includes("BORJA")) return "SBJ";
  if (num.startsWith("URG") || prt.includes("URUGUAIANA")) return "URG";
  if (num.startsWith("FZI") || prt.includes("FOZ")) return "FZI";
  if (num.startsWith("CHU") || prt.includes("CHUÍ") || prt.includes("CHUI")) return "CHU";
  if (num.startsWith("SLV") || prt.includes("LIVRAMENTO")) return "SLV";
  if (num.startsWith("STS") || prt.includes("SANTOS")) return "STS";
  if (num.startsWith("ITJ") || prt.includes("ITAJA")) return "ITJ";
  if (num.startsWith("MAO") || prt.includes("MANAUS")) return "MAO";
  if (num.startsWith("GRU") || num.startsWith("VCP") || prt.includes("GUARULHOS") || prt.includes("VIRACOPOS")) return "GRU";
  if (num.startsWith("SFS") || prt.includes("FRANCISCO DO SUL")) return "SFS";
  if (num.startsWith("JAG") || prt.includes("JAGUAR")) return "JAG";
  if (num.startsWith("POA") || prt.includes("PORTO ALEGRE")) return "POA";

  return "MATRIZ";
}

// Normaliza o Canal da RFB
function normalizeCanal(rawCanal: any, rawSituacao: any): CanalRfbType {
  const c = String(rawCanal || "").trim().toUpperCase();
  const s = String(rawSituacao || "").trim().toUpperCase();

  if (c === "VERDE" || s === "VERDE") return "VERDE";
  if (c === "AMARELO" || s === "AMARELO") return "AMARELO";
  if (c === "VERMELHO" || s === "VERMELHO") return "VERMELHO";
  if (c === "CINZA" || s === "CINZA") return "CINZA";
  if (s.includes("DESEMBARA")) return "VERDE";

  return "NÃO PARAMETRIZADO";
}

// Mapeia uma linha bruta de PMI_FCOMEX_IMPO para PmiProcessItem
export function mapRowToPmiProcess(row: any, index: number): PmiProcessItem {
  const numeroProcesso = String(row.NUMERO || `PMI-PROC-${1000 + index}`).trim();
  const refPmi = String(row.REF_PMI || numeroProcesso).trim();
  const id = numeroProcesso || refPmi || `PMI-${index + 1}`;

  const viaTransporte = normalizeVia(row.VIA_DE_TRANSPORTE);
  const portoFronteira = (row.PORTO_FRONTEIRA && row.PORTO_FRONTEIRA !== "None") ? String(row.PORTO_FRONTEIRA).trim() : "Porto/Fronteira Não Informado";
  const produto = (row.PRODUTO && row.PRODUTO !== "None" && row.PRODUTO !== "") ? String(row.PRODUTO).trim() : "MERCADORIA DIVERSA";
  const fabricante = (row.FABRICANTE && row.FABRICANTE !== "None" && row.FABRICANTE !== "null") ? String(row.FABRICANTE).trim() : undefined;
  
  const canalRfb = normalizeCanal(row.CANAL, row.DI_SITUACAO);
  const diNumero = (row.DI_NUMERO && row.DI_NUMERO !== "None" && row.DI_NUMERO !== "00/0000000-0") ? String(row.DI_NUMERO).trim() : undefined;
  const diSituacao = (row.DI_SITUACAO && row.DI_SITUACAO !== "None") ? String(row.DI_SITUACAO).trim() : undefined;
  const tipoDocumento = String(row.DI_DUIMP || "DI").trim().toUpperCase().includes("DUIMP") ? "DUIMP" : "DI";
  
  const conhecimento = (row.CONHECIMENTO && row.CONHECIMENTO !== "None") ? String(row.CONHECIMENTO).trim() : undefined;
  const ceMercanteMic = (row.CE_MERCANTE_MIC && row.CE_MERCANTE_MIC !== "None") ? String(row.CE_MERCANTE_MIC).trim() : undefined;
  const lpcoNumero = (row.LPCO_NUMERO && row.LPCO_NUMERO !== "None") ? String(row.LPCO_NUMERO).trim() : undefined;
  const liNumero = (row.LI_NUMERO && row.LI_NUMERO !== "None") ? String(row.LI_NUMERO).trim() : undefined;

  // Datas dos Marcos
  const dataEmbarque = parseBqDate(row.IM0013_DATA_EMBARQUE);
  const dataChegada = parseBqDate(row.IM0015_DATA_CHEGADA);
  const dataRegistroFcomex = parseBqDate(row.IM0024_DATA_REGISTRO);
  const dataRegistroDi = parseBqDate(row.IM0023_REGISTRO_DA_DI);
  const dataDesembaraco = parseBqDate(row.IM0028_PROCESSO_DESEMBARACADO);
  const dataLiberacaoMercadoria = parseBqDate(row.IM0034_LIBERACAO_DA_MERCADORIA);
  const dataSaidaRecinto = parseBqDate(row.IM0036_SAIDA_RECINTO_ALFANDEGA);

  // Status Geral do Processo
  let statusGeral: ProcessStatus = "Em Trânsito Internacional";
  if (dataSaidaRecinto) {
    statusGeral = "Concluído (Saída Recinto)";
  } else if (dataDesembaraco) {
    statusGeral = "Liberado / Desembaraçado";
  } else if (dataRegistroDi) {
    statusGeral = "Em Análise RFB";
  } else if (dataChegada) {
    statusGeral = "Aguardando Registro";
  } else if (dataEmbarque) {
    statusGeral = "Em Trânsito Internacional";
  } else {
    statusGeral = "Em Análise RFB";
  }

  // Lead Times
  const leadTimeTransitoDias = dateDiffDays(dataEmbarque, dataChegada) ?? undefined;
  const leadTimeRegistroDias = dateDiffDays(dataChegada, dataRegistroDi) ?? undefined;
  const leadTimeDesembaracoDias = dateDiffDays(dataRegistroDi, dataDesembaraco) ?? undefined;
  const leadTimeLiberacaoDias = dateDiffDays(dataDesembaraco, dataSaidaRecinto || dataLiberacaoMercadoria) ?? undefined;
  const leadTimeTotalDias = dateDiffDays(dataEmbarque || dataChegada, dataSaidaRecinto || dataDesembaraco) ?? undefined;

  // Ocorrências / Inconformidades
  let temOcorrencia = false;
  let motivoOcorrencia: string | undefined = undefined;
  let categoriaOcorrencia: string | undefined = undefined;

  if (canalRfb === "VERMELHO") {
    temOcorrencia = true;
    motivoOcorrencia = "Parametrização RFB: Canal Vermelho (Conferência Física e Documental)";
    categoriaOcorrencia = "Conferência Física";
  } else if (canalRfb === "AMARELO") {
    temOcorrencia = true;
    motivoOcorrencia = "Parametrização RFB: Canal Amarelo (Conferência Documental)";
    categoriaOcorrencia = "Conferência Documental";
  } else if (canalRfb === "CINZA") {
    temOcorrencia = true;
    motivoOcorrencia = "Parametrização RFB: Canal Cinza (Procedimento Especial de Valoração)";
    categoriaOcorrencia = "Pendência Aduaneira";
  } else if (leadTimeDesembaracoDias !== undefined && leadTimeDesembaracoDias > 7) {
    temOcorrencia = true;
    motivoOcorrencia = `Desembaraço Prolongado (${leadTimeDesembaracoDias} dias em análise fiscal)`;
    categoriaOcorrencia = "Pendência Aduaneira";
  }

  const filial = resolveFilial(numeroProcesso, portoFronteira);

  // País de Origem estimado a partir da fronteira
  let paisOrigem = "Argentina";
  if (filial === "URG" || filial === "SBJ") paisOrigem = "Argentina";
  else if (filial === "FZI") paisOrigem = "Paraguai";
  else if (filial === "CHU" || filial === "SLV") paisOrigem = "Uruguai";
  else if (viaTransporte === "Marítimo") paisOrigem = "Importação Marítima";
  else if (viaTransporte === "Aéreo") paisOrigem = "Importação Aérea";

  // Procura enriquecimento na planilha de follow da operação
  const matchDigits = (refPmi.match(/\d+/) || [])[0];
  const followItem = (matchDigits && FOLLOW_PMI_MAP[matchDigits]) || (lpcoNumero && FOLLOW_PMI_MAP[lpcoNumero]);

  const exportador = followItem?.exportador || fabricante;
  const fronteiraFollow = followItem?.fronteira;
  const statusLpco = followItem?.statusLpco || (lpcoNumero ? "DEFERIDO" : undefined);
  const canalInspecao = followItem?.canalInspecao || (canalRfb === "VERDE" ? "CONF DOCUMENTAL" : canalRfb === "VERMELHO" ? "CONF FISICA" : undefined);
  const registroLpco = followItem?.registroLpco || dataRegistroFcomex;
  
  let parecerOperacional = followItem?.parecerOperacional;
  if (!parecerOperacional) {
    if (statusGeral === "Concluído (Saída Recinto)") {
      parecerOperacional = "Desembaraço concluído e mercadoria retirada do recinto";
    } else if (statusGeral === "Liberado / Desembaraçado") {
      parecerOperacional = "Desembaraço deferido RFB / Ag. carregamento e saída";
    } else if (statusGeral === "Em Análise RFB") {
      parecerOperacional = canalRfb === "VERDE" ? "Canal Verde: Processamento Siscomex" : "Conferência documental perante a RFB";
    } else if (statusGeral === "Aguardando Registro") {
      parecerOperacional = "Carga chegada na fronteira / Em preparação para registro da DI/DUIMP";
    } else {
      parecerOperacional = "Veículo em trânsito internacional até o ponto de entrada";
    }
  }

  return {
    id,
    numeroProcesso,
    refPmi,
    viaTransporte,
    modal: viaTransporte,
    portoFronteira,
    produto,
    fabricante,
    canalRfb,
    diNumero,
    diSituacao,
    tipoDocumento,
    conhecimento,
    ceMercanteMic,
    lpcoNumero: followItem?.lpco || lpcoNumero,
    liNumero,
    dataEmbarque,
    dataChegada,
    dataRegistroFcomex,
    dataRegistroDi,
    dataDesembaraco,
    dataLiberacaoMercadoria,
    dataSaidaRecinto,
    leadTimeTransitoDias,
    leadTimeRegistroDias,
    leadTimeDesembaracoDias,
    leadTimeLiberacaoDias,
    leadTimeTotalDias,
    statusGeral,
    temOcorrencia,
    motivoOcorrencia,
    categoriaOcorrencia,
    filial,
    cliente: "PMI Foods",
    paisOrigem,
    // Dados enriquecidos do Follow Operacional Pibernat
    exportador,
    fronteiraFollow,
    statusLpco,
    canalInspecao,
    registroLpco,
    parecerOperacional,
    // Compatibilidade com componentes legados
    referenciaLace: refPmi,
    poCliente: refPmi,
    planta: fabricante || portoFronteira,
    isDlv: viaTransporte.includes("Ficta")
  };
}

// Serviço Singleton para Conexão, Cache e Busca no BigQuery
export class PmiBigQueryService {
  private static cachedData: PmiDashboardData | null = null;
  private static lastFetchTime: number = 0;
  private static isFetching: boolean = false;
  private static isUsingMockFallback: boolean = false;

  public static async fetchDashboardData(forceRefresh = false): Promise<{ data: PmiDashboardData; fromBigQuery: boolean }> {
    let projectId = (process.env.BQ_PROJECT_ID || "warehouse-pibernat").trim();
    let dataset = (process.env.BQ_DATASET || "Clientes_impo").trim();
    let table = (process.env.BQ_TABLE || "PMI_FCOMEX_IMPO").trim();
    let location = (process.env.BQ_LOCATION || "southamerica-east1").trim();

    // Proteção contra concatenação de env vars via CLI PowerShell
    if (projectId.includes(" ") || projectId.includes("BQ_")) {
      const tokens = projectId.split(/\s+/);
      for (const tok of tokens) {
        if (tok.startsWith("BQ_DATASET=")) dataset = tok.split("=")[1].trim();
        else if (tok.startsWith("BQ_TABLE=")) table = tok.split("=")[1].trim();
        else if (tok.startsWith("BQ_LOCATION=")) location = tok.split("=")[1].trim();
        else if (tok.startsWith("BQ_PROJECT_ID=")) projectId = tok.split("=")[1].trim();
        else if (!tok.includes("=")) projectId = tok.trim();
      }
    }

    if (!projectId || projectId.includes(" ")) projectId = "warehouse-pibernat";
    if (!dataset || dataset.includes(" ")) dataset = "Clientes_impo";
    if (!table || table.includes(" ")) table = "PMI_FCOMEX_IMPO";
    if (!location || location.includes(" ")) location = "southamerica-east1";

    const config: BigQueryConfig = {
      projectId,
      dataset,
      table,
      location,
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
      console.log(`📡 Consultando BigQuery PMI (${config.projectId}.${config.dataset}.${config.table})...`);
      const bigquery = getBigQueryClient(config);

      const query = `
        SELECT * 
        FROM \`${config.projectId}.${config.dataset}.${config.table}\`
        ORDER BY COALESCE(IM0023_REGISTRO_DA_DI, IM0015_DATA_CHEGADA, IM0013_DATA_EMBARQUE) DESC
        LIMIT 10000
      `;

      let rows: any[] = [];
      try {
        const [result] = await bigquery.query({ query, location: config.location });
        rows = result;
      } catch (locErr: any) {
        console.warn("⚠️ Tentando consulta BigQuery sem location explícita...", locErr.message);
        const [result] = await bigquery.query({ query });
        rows = result;
      }

      console.log(`✅ BigQuery respondeu com ${rows.length} registros para o cliente PMI com sucesso!`);

      if (rows && rows.length > 0) {
        const processos = rows.map((row: any, idx: number) => mapRowToPmiProcess(row, idx));
        const dashboardData = computeDashboardDataFromProcesses(processos);

        this.cachedData = dashboardData;
        this.lastFetchTime = Date.now();
        this.isUsingMockFallback = false;
        this.isFetching = false;

        return { data: dashboardData, fromBigQuery: true };
      } else {
        console.warn("⚠️ Tabela do BigQuery retornou 0 linhas. Usando mock determinístico.");
      }
    } catch (error: any) {
      console.error("⚠️ Erro ao consultar BigQuery:", error.message || error);
      console.log("ℹ️ Ativando fallback com dados determinísticos simulados de PMI.");
    }

    // Fallback para Mock se der erro de autenticação ou indisponibilidade
    this.cachedData = generateMockPmiData();
    this.lastFetchTime = Date.now();
    this.isUsingMockFallback = true;
    this.isFetching = false;

    return { data: this.cachedData, fromBigQuery: false };
  }
}
