// Types for PMI Foods Import & Logistics KPI Dashboard - Pibernat Logística

export type ModalType = "Rodoviário" | "Marítimo" | "Aéreo" | "Entrada/Saída Ficta" | string;
export type CanalRfbType = "VERDE" | "AMARELO" | "VERMELHO" | "CINZA" | "NÃO PARAMETRIZADO";
export type TipoDeclaracao = "DI" | "DUIMP" | string;
export type ProcessStatus = 
  | "Concluído (Saída Recinto)"
  | "Liberado / Desembaraçado"
  | "Em Análise RFB"
  | "Aguardando Registro"
  | "Em Trânsito Internacional";

export interface PmiProcessItem {
  id: string;                          // Identificador único (NUMERO ou REF_PMI)
  numeroProcesso: string;              // NUMERO: Código interno Pibernat FComex (ex: SBJI2551852)
  refPmi: string;                      // REF_PMI: Referência / PO do cliente PMI Foods (ex: PMI873042 - RUNFO)
  viaTransporte: ModalType;            // VIA_DE_TRANSPORTE: RODOVIARIA, MARITIMA, AEREA, etc.
  modal: ModalType;                    // Alias para compatibilidade visual
  portoFronteira: string;              // PORTO_FRONTEIRA: IRF - SÃO BORJA, ALF - URUGUAIANA, etc.
  produto: string;                     // PRODUTO: LEITE EM PO, PICANHA, SEBO BOVINO, TAURINA, etc.
  conhecimento?: string;               // CONHECIMENTO: CRT, BL, AWB
  fabricante?: string;                 // FABRICANTE: Razão social da planta/fornecedor
  canalRfb: CanalRfbType;              // CANAL: VERDE, AMARELO, VERMELHO, CINZA
  diNumero?: string;                   // DI_NUMERO: Número da Declaração de Importação
  diSituacao?: string;                 // DI_SITUACAO: Situação da DI (VERDE, DESEMBARACADA, etc.)
  tipoDocumento: TipoDeclaracao;       // DI_DUIMP: 'DI' ou 'DUIMP'
  ceMercanteMic?: string;              // CE_MERCANTE_MIC: CE Mercante ou MIC-DTA
  lpcoNumero?: string;                 // LPCO_NUMERO: Número LPCO (MAPA / ANVISA)
  liNumero?: string;                   // LI_NUMERO: Licença de Importação
  
  // Marcos de Datas (YYYY-MM-DD e timestamps)
  dataEmbarque?: string;               // IM0013_DATA_EMBARQUE: Início da jornada internacional
  dataChegada?: string;                // IM0015_DATA_CHEGADA: Chegada no porto/fronteira
  dataRegistroFcomex?: string;         // IM0024_DATA_REGISTRO: Registro no FComex
  dataRegistroDi?: string;             // IM0023_REGISTRO_DA_DI: Registro da DI/DUIMP na RFB
  dataDesembaraco?: string;            // IM0028_PROCESSO_DESEMBARACADO: Desembaraço aduaneiro
  dataLiberacaoMercadoria?: string;    // IM0034_LIBERACAO_DA_MERCADORIA: Termo de Liberação MAPA/Terminal
  dataSaidaRecinto?: string;           // IM0036_SAIDA_RECINTO_ALFANDEGA: Conclusão / Saída do Recinto

  // Indicadores de Lead Time Calculados (em dias corridos)
  leadTimeTransitoDias?: number;       // Embarque -> Chegada
  leadTimeRegistroDias?: number;       // Chegada -> Registro DI
  leadTimeDesembaracoDias?: number;    // Registro DI -> Desembaraço
  leadTimeLiberacaoDias?: number;      // Desembaraço -> Saída do Recinto
  leadTimeTotalDias?: number;          // Embarque -> Saída do Recinto (ou até o marco mais recente)

  // Status e Ocorrências Operacionais
  statusGeral: ProcessStatus;          // Status do funil
  temOcorrencia: boolean;              // True se canal != VERDE ou tempo de desembaraço anômalo
  motivoOcorrencia?: string;           // Ex: "Parametrização RFB: Canal Vermelho"
  categoriaOcorrencia?: string;        // "Conferência Física" | "Conferência Documental" | "Pendência Aduaneira" | "Nenhuma"
  
  // Unidade Pibernat / Filial
  filial: string;                      // Filial Pibernat identificada (SBJ, URG, FZI, CHU, STS, ITJ, etc.)
  cliente: string;                     // "PMI Foods"
  paisOrigem?: string;                 // País de procedência inferido (Argentina, Uruguai, Paraguai, etc.)
  
  // Dados Enriquecidos da Planilha de Follow Operacional da Pibernat
  exportador?: string;                 // Nome do Exportador na planilha de follow (ex: GARCIA HNOS, LACTOLANDA)
  fronteiraFollow?: string;            // Fronteira de entrada (URUGUAIANA, FOZ, SÃO BORJA, DIONISIO)
  statusLpco?: string;                 // DEFERIDO, INSPEÇÃO FISICA, EM EXIGENCIA, EM ANALISE
  canalInspecao?: string;              // COLETA DE AMOSTRA, CONF FISICA, CONF DOCUMENTAL, EM ANALISE
  registroLpco?: string;               // Data de registro do LPCO na planilha
  parecerOperacional?: string;         // Parecer operacional em tempo real da equipe (ex: "Amostra não conforme", "Ag retorno do laboratorio", etc.)

  // Compatibilidade com componentes legados
  referenciaLace?: string;             // Alias para refPmi
  poCliente?: string;                  // Alias para refPmi
  planta?: string;                     // Alias para fabricante / porto
  isDlv?: boolean;                     // True se modal for entrada/saída ficta
}

// Aliases para compatibilidade total de tipos
export type LactalisProcessItem = PmiProcessItem;

export interface KpiMetric {
  id: string | number;
  title: string;
  value: string | number;
  change: string;
  isPositive: boolean;
  subtitle?: string;
  target?: string;
}

export interface ModalMonthlyData {
  mes: string;
  mesKey: string;
  rodoviario: number;
  maritimo: number;
  aereo: number;
  ficta?: number;
  total: number;
}

export interface CanalDistribution {
  canal: string;
  quantidade: number;
  percentual: number;
  color: string;
}

export interface PortoDistribution {
  porto: string;
  quantidade: number;
  percentual: number;
  rodoviario?: number;
  maritimo?: number;
  aereo?: number;
}

export interface ProdutoDistribution {
  produto: string;
  quantidade: number;
  percentual: number;
}

export interface FabricanteDistribution {
  fabricante: string;
  quantidade: number;
  percentual: number;
}

export interface LeadTimeStageData {
  etapa: string;
  descricao: string;
  diasMedios: number;
  diasMedianos?: number;
  totalProcessos: number;
}

export interface PmiFilterOptions {
  periodoAno: string;
  periodoMes: string;
  viaTransporte: string;
  portoFronteira: string;
  canalRfb: string;
  tipoDocumento: string;
  produto: string;
  fabricante: string;
  statusGeral: string;
  busca: string;
  filial?: string;
  // Campos legados
  modal?: string;
  cliente?: string;
  planta?: string;
  paisDestino?: string;
  status?: string;
  otdStatus?: string;
  ddlStatus?: string;
  tipoProcessoFiltro?: string;
}

export type FilterOptions = PmiFilterOptions;

export interface PmiDashboardData {
  kpis: {
    totalProcessos: number;
    totalEmbarques?: number;            // Alias
    totalProcessosGeral?: number;       // Alias
    processosConcluidos: number;
    processosEmAndamento: number;
    processosEmTransito: number;
    taxaCanalVerdePercent: number;
    totalCanalVerde: number;
    totalCanalAmarelo: number;
    totalCanalVermelho: number;
    totalCanalCinza: number;
    totalDuimp: number;
    totalDi: number;
    taxaAdocaoDuimpPercent: number;
    leadTimeMedioGeralDias: number;
    leadTimeTransitoMedioDias: number;
    leadTimeDesembaracoMedioDias: number;
    leadTimeLiberacaoMedioDias: number;
    totalComLi: number;
    totalComLpco: number;
    totalComConhecimento: number;
    taxaOcorrenciasPercent: number;
  };
  volumetriaPorMes: ModalMonthlyData[];
  embarquesPorModalMes?: ModalMonthlyData[]; // Alias
  distribuicaoCanais: CanalDistribution[];
  distribuicaoPortos: PortoDistribution[];
  distribuicaoProdutos: ProdutoDistribution[];
  distribuicaoFabricantes: FabricanteDistribution[];
  leadTimeEtapas: LeadTimeStageData[];
  distribuicaoVias: { via: string; quantidade: number; percentual: number }[];
  processos: PmiProcessItem[];
  // Campos de integridade
  integridadeDados?: { campo: string; preenchidos: number; total: number; percentual: number; categoria: string }[];
}

export type LactalisDashboardData = PmiDashboardData;

export type UserRole = "operacao" | "cliente" | "admin";
export type UserLanguage = "pt" | "es" | "en";

export interface UserSession {
  login: string;
  nome: string;
  role: UserRole;
  language: UserLanguage;
  filterCacOnly?: boolean;
  email?: string;
}
