
export interface CampoAuditado {
  campo: string;
  preenchidos: number;
  total: number;
  percentual: number;
  status: "Excelente" | "Bom" | "Regular" | "Atenção" | "Operacional";
}

export interface InconsistenciaAuditada {
  tipo: string;
  descricao: string;
  severidade: "Crítica" | "Alerta" | "Informativo" | "Conforme";
}

export interface AuditoriaData {
  scoreQualidadeGeral: number;
  totalProcessosAuditados: number;
  processosBpm: number;
  processosFcomex: number;
  processosCasados: number;
  camposAuditados: CampoAuditado[];
  inconsistenciasDetectadas: InconsistenciaAuditada[];
}

// Types for Savoy Indústria de Cosméticos - Dashboard de Controle Operacional & Farol
// Pibernat Logística & Savoy

export type ModalType = "Rodoviário" | "Marítimo" | "Aéreo" | "Entrada/Saída Ficta" | string;
export type CanalRfbType = "VERDE" | "AMARELO" | "LARANJA" | "VERMELHO" | "CINZA" | "NÃO PARAMETRIZADO";
export type TipoDeclaracao = "DI" | "DUIMP" | string;
export type FarolStatusType = "no_prazo" | "atencao" | "atrasado" | "concluido";

export interface ProcessContainer {
  numero: string;
  prevEntregaPlanta?: string;
  prevColeta?: string;
  coletaCarga?: string;
  entregaPlanta?: string;
  saidaDestino?: string;
  limiteDevolucao?: string;
  devolucao?: string;
  isDemurrage?: boolean;
}

export interface ProcessInvoice {
  id: number;
  numero: string;
  dataEmissao?: string;
  valorTotal: number;
  dataVencimento?: string;
}

export interface ProcessObservacao {
  data?: string;
  fase: string;
  usuario: string;
  descricao: string;
}

export interface ProcessProduto {
  item?: number;
  nome: string;
  quantidade: number;
  valorUnitario: number;
  precoTotal: number;
  ncm?: string;
  unidade?: string;
}

export interface SavoyProcessItem {
  id: string;                          // Identificador único (documentId ou PROCESSO_NR)
  documentId?: number | null;          // ID no BPM Savoy
  numeroProcesso: string;              // Código interno FComex (ex: SPAI2652649)
  refCliente: string;                  // Referência do cliente Savoy (PO / Pedido de Compra)
  cliente: string;                     // "Savoy Indústria de Cosméticos S.A."
  exportador: string;                  // Fornecedor / Fabricante internacional
  viaTransporte: ModalType;            // Marítimo, Rodoviário, Aéreo
  modal: ModalType;                    // Alias
  portoFronteira: string;              // Recinto de despacho (ex: PORTO DE SANTOS, GUARULHOS)
  produto: string;                     // Descrição da mercadoria / insumos cosméticos
  canalRfb: CanalRfbType;              // VERDE, AMARELO, VERMELHO, CINZA
  diNumero?: string;                   // Número da DI ou DUIMP
  tipoDocumento: TipoDeclaracao;       // 'DI' ou 'DUIMP'
  statusGeral: string;                 // Fase do processo (Prontidão, Trânsito, Chegada, Desembaraço, Concluído)
  statusAduaneiro: string;             // LIBERADO, DESEMBARAÇADO, EM ANÁLISE, etc.
  farolStatus: FarolStatusType;        // 'no_prazo' | 'atencao' | 'atrasado' | 'concluido'
  farolDiasUteis: number;              // Dias úteis decorridos na etapa
  temOcorrencia: boolean;              // True se farol atencao/atrasado ou canal != VERDE
  
  // Datas cronológicas
  dataRegistroDi?: string;             // Data de registro da DI
  dataChegada?: string;                // Previsão ou chegada no recinto/porto
  dataEmbarque?: string;               // Data de embarque na origem
  dataDesembaraco?: string;            // Data do desembaraço aduaneiro
  dataEntrega?: string;                // Data de entrega na planta Savoy
  faseSavoy?: string;
  etapaSlaAtual?: string;
  diasArmazenagem?: number;
  periodoArmazenagem?: string;
  riscoArmazenagem?: "normal" | "alerta" | "critico";

  // Valores financeiros
  cifUsd: number;                      // Valor CIF em Dólar USD
  cifBrl: number;                      // Valor CIF em Reais BRL
  impostosTotal: number;               // Soma de II, IPI, PIS, COFINS, ICMS

  // Objetos filhos das views conectadas
  containers?: ProcessContainer[];
  invoices?: ProcessInvoice[];
  observacoes?: ProcessObservacao[];
  produtos?: ProcessProduto[];

  // Compatibilidade com componentes legados
  filial?: string;
  leadTimeTransitoDias?: number;
  leadTimeRegistroDias?: number;
  leadTimeDesembaracoDias?: number;
  leadTimeLiberacaoDias?: number;
  leadTimeTotalDias?: number;
  motivoOcorrencia?: string;
  categoriaOcorrencia?: string;
  paisOrigem?: string;
  poCliente?: string;
  planta?: string;
  conhecimento?: string;
  fabricante?: string;
  dataSaidaRecinto?: string;
  dataLiberacaoMercadoria?: string;
  liNumero?: string;
  lpcoNumero?: string;
  diSituacao?: string;
  ceMercanteMic?: string;
  parecerOperacional?: string;
  slaRules?: unknown;
  armazenagemRules?: unknown;
}

// Alias para compatibilidade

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

export interface SavoyFilterOptions {
  periodoAno: string;
  periodoMes: string;
  viaTransporte: string;
  portoFronteira: string;
  canalRfb: string;
  tipoDocumento: string;
  produto: string;
  fabricante: string;
  statusGeral: string;
  farolStatus?: string;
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

export type FilterOptions = SavoyFilterOptions;

// ============================================================
// GESTOR DE VIEWS / FONTES DE DADOS CONECTADAS (LOOKER STUDIO)
// ============================================================

export interface ConnectedDataSource {
  id: string;
  tableId: string;
  projeto: string;
  dataset: string;
  tabela: string;
  tipo: string;
  status?: string;
  qtdLinhas?: number;
  qtdColunas?: number;
  chavePrimaria: string;
  chavesEstrangeiras: string[];
  descricao: string;
  metricasAlimentadas: string[];
  esquema?: { nome: string; tipo: string; modo?: string; descricao?: string }[];
}

export interface DataSourceRelation {
  id: string;
  fonteOrigem: string;
  fonteDestino: string;
  tipoJoin: string;
  cardinalidade: string;
  chaves: { campoOrigem: string; campoDestino: string }[];
  descricao: string;
}

export interface MetricMapping {
  metrica: string;
  painel: string;
  viewsUtilizadas: string[];
  camposUtilizados: string[];
  regraCalculo: string;
}

export interface SavoySlaRule {
  linha: number;
  metrica: string;
  observacao?: string | null;
  unidade: string;
  faixas: {
    no_prazo: string;
    atencao: string;
    alerta: string;
    atraso: string;
  };
  fase_fluig?: string | null;
  fase_bi?: string | null;
  inicio?: string | null;
  fim?: string | null;
  condicional?: string | null;
}

export interface SavoyArmazenagemRule {
  modal: string;
  recinto: string;
  periodos_dias: (number | string)[];
}

export interface ViewsManagerData {
  viewsConectadas: ConnectedDataSource[];
  relacionamentos: DataSourceRelation[];
  metricMappings: MetricMapping[];
  slaRules?: SavoySlaRule[];
  armazenagemRules?: SavoyArmazenagemRule[];
}

export interface SavoyDashboardData {
  success?: boolean;
  client?: string;
  fromBigQuery?: boolean;
  timestamp?: string;
  kpis: {
    totalProcessos: number;
    totalEmbarques?: number;
    totalProcessosGeral?: number;
    processosConcluidos: number;
    processosEmAndamento: number;
    processosNoPrazo?: number;
    processosEmAtencao?: number;
    processosEmAtraso?: number;
    processosEmTransito?: number;
    taxaCanalVerdePercent: number;
    totalCanalVerde: number;
    totalCanalAmarelo: number;
    totalCanalVermelho: number;
    totalCanalCinza: number;
    totalDuimp?: number;
    totalDi?: number;
    taxaAdocaoDuimpPercent?: number;
    leadTimeMedioGeralDias: number;
    leadTimeTransitoMedioDias?: number;
    leadTimeDesembaracoMedioDias: number;
    leadTimeLiberacaoMedioDias?: number;
    totalComLi?: number;
    totalComLpco?: number;
    totalComConhecimento?: number;
    taxaOcorrenciasPercent?: number;
    cifTotalUsd?: number;
    cifTotalBrl?: number;
    impostosTotalBrl?: number;
    totalContainers?: number;
    totalInvoices?: number;
    distribuicaoFasesSavoy?: Record<string, number>;
    distribuicaoArmazenagem?: Record<string, number>;
    totalProcessosArmazenagem?: number;
    totalRiscoArmazenagem?: number;
    taxaAderenciaSla?: number;
    auditoria?: AuditoriaData;
  };
  auditoria?: AuditoriaData;
  volumetriaPorMes: ModalMonthlyData[];
  embarquesPorModalMes?: ModalMonthlyData[];
  distribuicaoCanais: CanalDistribution[];
  distribuicaoPortos: PortoDistribution[];
  distribuicaoProdutos: ProdutoDistribution[];
  distribuicaoFabricantes?: FabricanteDistribution[];
  leadTimeEtapas?: LeadTimeStageData[];
  distribuicaoVias: { via: string; quantidade: number; percentual: number }[];
  processos: SavoyProcessItem[];
  viewsManager?: ViewsManagerData;
  integridadeDados?: { campo: string; preenchidos: number; total: number; percentual: number; categoria: string }[];
}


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
