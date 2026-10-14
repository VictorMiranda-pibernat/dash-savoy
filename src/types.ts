// Types for Lactalis Export & Logistics Dashboard
export type ModalType = "Marítimo" | "Rodoviário" | "Aéreo";
export type OtdStatus = "No Prazo" | "Atrasado" | "Em Trânsito";
export type DdlStatus = "Cumprido" | "Expirado" | "Pendente" | "N/A";
export type DocStatus = "Emitido" | "Pendente" | "Em Revisão" | "Enviado ao Cliente";
export type ProcessStatus = "Entregue" | "Em Trânsito" | "Aguardando Embarque" | "Em Carregamento" | "Desembaraçado";
export type ResponsabilidadeDespesa = "Comissária" | "Importador" | "Administrativo" | "Exportador" | string;

export interface DespesaItem {
  id?: number | string;
  codigo?: string;              // Ex: DE0402, DE0792, DE0505
  dataCadastro?: string;        // Data de cadastro da despesa
  despesa: string;             // Nome/Descrição da despesa
  dataVencimento?: string;      // Vencimento da fatura/boleto
  fornecedor?: string;          // Razão social / Fantasia do fornecedor
  contaFornecedor?: string;     // Banco / Agência / Conta
  responsabilidade?: ResponsabilidadeDespesa; // Comissária vs Importador vs Administrativo
  formaPagamento?: string;      // Boleto, Depósito, Dinheiro
  valorRs: number;              // Valor Nominal / Real em R$
  valorLiquido: number;         // Valor Líquido em R$
  dataPagamento?: string;       // Data da baixa/pagamento
  situacao: "Pago" | "Pendente" | "Aprovado" | "Cancelado" | string; // Situação
  aprovacao?: string;           // Analista que aprovou
}

export interface LactalisProcessItem {
  id: string | number;
  referenciaLace: string;        // Ref. Agenciamento / LACE
  poCliente: string;             // PO do Cliente
  cliente: string;               // Importador / Cliente Final
  paisDestino: string;           // País de Destino
  planta: string;                // Planta Exportadora Lactalis
  plantaCnpj?: string;           // CNPJ da Planta
  modal: ModalType;              // Marítimo, Rodoviário, Aéreo
  produto: string;               // Linha / Nome do Produto
  sku: string;                   // Código SKU
  pesoLiquidoKg: number;         // Peso Líquido em kg
  pesoLiquidoTon: number;        // Peso Líquido em Toneladas
  valorFobUsd: number;           // Valor FOB USD
  valorFobBrl?: number;          // Valor Total em Moeda Nacional (R$)
  precoKgUsd: number;            // Preço por kg em USD ($/kg)
  precoKgBrl?: number;           // Preço por kg em BRL (R$/kg)
  
  // Custos e Despesas Operacionais (Frete Local, Internacional, Taxas, Estadias)
  despesasOperacionaisBrl: number; // Total de Despesas do Embarque em R$
  freteInternacionalBrl?: number;  // Frete Internacional Marítimo/Aéreo
  freteLocalBrl?: number;          // Frete Local / Rodoviário de Coleta
  taxasLocaisBrl?: number;         // Taxas Portuárias, THC, Scanner, ISPS, BL Fee
  estadiasDetentionBrl?: number;   // Demurrage, Detention, Extensão de Free Time
  qtdDespesas?: number;            // Quantidade de lançamentos de despesas
  despesasPagasBrl?: number;       // Total pago em R$
  despesasAprovadasBrl?: number;   // Total aprovado em R$
  despesasComissariaBrl?: number;  // Despesas pagas pela comissária
  despesasImportadorBrl?: number;  // Despesas pagas pelo importador
  despesasAdministrativoBrl?: number; // Despesas administrativas
  despesasItens?: DespesaItem[];   // Lista detalhada das despesas daquele processo (Aba Despesas)
  
  // Classificação do Processo (Embarque Real de Exportação vs Declaração Ficta / DLV)
  isDlv: boolean;                  // True se for Declaração de Liberação Veterinária (Ficta)
  tipoProcesso: "Embarque" | "DLV";// Classificação visual
  
  // Marcos do Lead Time
  dataEmissaoNf: string;         // Marco 1: Emissão NF (Início)
  dataCarregamentoPrev: string;  // Previsão Carregamento
  dataCarregamentoReal?: string; // Marco 2: Carregamento Real (Coleta)
  dataBooking?: string;          // Data de Confirmação do Booking
  dataCutOff: string;            // Marco 3: Deadline Cut-off do Porto/Terminal
  dataEtd: string;               // Marco 4: Data de Partida / Embarque
  dataEtaPrev: string;           // Previsão de Chegada no Destino
  dataEtaReal?: string;          // Marco 5: Chegada Real no Destino
  dataEntregaReal?: string;      // Marco 6: Entrega Final ao Cliente
  dataSolicitacaoCliente: string;// Data de Solicitação do Cliente
  
  // Indicadores de Performance (KPIs)
  otdStatus: OtdStatus;          // No Prazo vs Atrasado
  otdDiasDiferenca: number;      // Dias de antecipação (-) ou atraso (+)
  ddlStatus: DdlStatus;          // Cumprimento do DDL
  ddlHorasDiferenca?: number;    // Diferença em horas em relação ao Cut-off
  
  // Documentação (BL / AWB / CRT)
  tipoDocumento: "BL" | "AWB" | "CRT";
  numeroDocumento?: string;
  dataEmissaoDoc?: string;
  docStatus: DocStatus;
  docAgingDias: number;          // Dias pendente / aging
  
  // Ocorrências e Avarias
  temOcorrencia: boolean;
  motivoOcorrencia?: string;
  categoriaOcorrencia?: "Atraso de Coleta" | "Avaria de Embalagem" | "Atraso de Booking/Armador" | "Divergência Documental" | "Retenção Alfandegária" | "No-Show Transportadora" | "Nenhuma";
  descricaoOcorrencia?: string;
  
  // Custos e Operação
  agenteCargas?: string;
  armadorTransportador?: string;
  statusGeral: ProcessStatus;
  portoOrigem?: string;
  portoDestino?: string;
  
  // Dados FComex Siscomex & Auditoria
  dueNumero?: string;
  dueSituacao?: string;
  canalRfb?: "VERDE" | "LARANJA" | "VERMELHO" | "CINZA" | string;
  chaveNfe?: string;
  dataDesembaraco?: string;
  dataDueRegistro?: string;
  analistaCriacao?: string;
  valorRs?: number;
  filial?: "FZI" | "RGD" | string;
}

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
  mesKey?: string;
  maritimo: number;
  rodoviario: number;
  aereo: number;
  total: number;
}

export interface OtdMonthlyData {
  mes: string;
  mesKey?: string;
  otd?: number;
  otdPercent: number;
  meta?: number;
  noPrazo: number;
  atrasado: number;
  total: number;
}

export interface LeadTimeStageData {
  etapa: string;
  descricao: string;
  diasMedios: number;
  metaDias: number;
  status: "No Prazo" | "Alerta" | "Crítico";
}

export interface DocAgingData {
  faixa: "0-3 dias" | "4-7 dias" | "8-15 dias" | "+15 dias";
  quantidade: number;
  percentual: number;
  documentos: string[];
}

export interface OcorrenciaMotivoData {
  motivo: string;
  quantidade: number;
  percentual: number;
  impactoMedioHoras: number;
}

export type TimeWindowPreset = "ALL" | "7D" | "30D" | "90D" | "180D" | "YTD" | "CUSTOM";
export type DateFieldTarget = "dataEmissaoNf" | "dataEtd" | "dataEtaPrev" | "dataDesembaraco";

export interface LeadTimeModalData {
  modal: string;
  leadTimeMedio: number;
  metaDias: number;
  embarques: number;
}

export interface LeadTimeBucketData {
  faixa: string;
  quantidade: number;
  percentual: number;
}

export interface LeadTimeTrendData {
  mes: string;
  maritimo: number;
  rodoviario: number;
  aereo: number;
  geral: number;
}

export interface DocStatusDistribution {
  status: string;
  quantidade: number;
  percentual: number;
  color: string;
}

export interface DocAgingByModal {
  faixa: string;
  BL: number;
  CRT: number;
  AWB: number;
  total: number;
}

export interface DocAgentSpeedData {
  agente: string;
  avgAging: number;
  totalDocs: number;
}

export interface ParetoOcorrenciaData {
  motivo: string;
  quantidade: number;
  percentual: number;
  acumulado: number;
}

export interface CanaisRfbPlantaData {
  planta: string;
  verde: number;
  laranja: number;
  vermelho: number;
  total: number;
}

export interface OcorrenciasTrendData {
  mes: string;
  taxa: number;
  totalOcorrencias: number;
  embarques: number;
}

export interface DataIntegrityMetric {
  campo: string;
  preenchidos: number;
  total: number;
  percentual: number;
  categoria: string;
}

export interface FilterOptions {
  periodoMes: string;
  janelaTemporal?: TimeWindowPreset;
  dataInicial?: string;
  dataFinal?: string;
  campoDataRef?: DateFieldTarget;
  modal: string;
  planta: string;
  paisDestino: string;
  cliente: string;
  produto: string;
  status: string;
  otdStatus: string;
  ddlStatus: string;
  busca: string;
  filial?: string;
  tipoProcessoFiltro?: "TODOS" | "EMBARQUES" | "DLV";
}

export interface ExtendedAnalyticsData {
  leadTimePorModal: LeadTimeModalData[];
  leadTimeFaixas: LeadTimeBucketData[];
  leadTimeTendencia: LeadTimeTrendData[];
  docsPorStatus: DocStatusDistribution[];
  docAgingPorTipo: DocAgingByModal[];
  docsPorAgente: DocAgentSpeedData[];
  paretoOcorrencias: ParetoOcorrenciaData[];
  canaisPorPlanta: CanaisRfbPlantaData[];
  ocorrenciasTendencia: OcorrenciasTrendData[];
  integridadeDados: DataIntegrityMetric[];
}

export interface LactalisDashboardData {
  kpis: {
    totalEmbarques: number;        // Embarques Reais de Exportação
    totalProcessosGeral: number;   // Total geral incluindo DLVs
    dlvCount: number;              // Quantidade de DLVs
    volumeTotalTon: number;        // Volume em Toneladas
    valorTotalFobUsd: number;      // Valor Total FOB Exportado (USD)
    valorTotalFobBrl: number;      // Valor Total FOB Exportado (R$)
    totalDespesasBrl: number;      // Total de Despesas Operacionais (R$)
    despesasPagasBrl?: number;     // Total de Despesas Pagas (R$)
    despesasPendentesBrl?: number; // Total de Despesas Pendentes (R$)
    freteInternacionalTotalBrl?: number; // Total Frete Internacional
    freteLocalTotalBrl?: number;         // Total Frete Local / Rodoviário
    taxasLocaisTotalBrl?: number;        // Total Taxas Portuárias / THC
    estadiasTotalBrl?: number;           // Total Estadias e Demurrage
    despesasComissariaBrl?: number;      // Despesas Comissária
    despesasImportadorBrl?: number;      // Despesas Importador
    despesasAdministrativoBrl?: number;  // Despesas Administrativo
    precoKgMedioUsd: number;       // Preço Médio por kg ($/kg)
    otdTaxaPercent: number;
    cumprimentoDdlPercent: number;
    taxaOcorrenciasPercent: number;
    leadTimeMedioGeralDias: number;
    docsPendentesCount: number;
  };
  embarquesPorModalMes: ModalMonthlyData[];
  otdHistorico: OtdMonthlyData[];
  leadTimeEtapas: LeadTimeStageData[];
  docAging: DocAgingData[];
  ocorrenciasPorMotivo: OcorrenciaMotivoData[];
  volumePorPlanta: { planta: string; volumeTon: number; embarques: number; valorFobUsd?: number; despesasBrl?: number }[];
  volumePorPais: { pais: string; volumeTon: number; embarques: number; otd: number; valorFobUsd?: number; despesasBrl?: number }[];
  despesasPorCategoria?: { categoria: string; valorBrl: number; percentual: number }[];
  despesasPorModal?: { modal: string; valorBrl: number; percentual: number; mediaPorEmbarque: number }[];
  despesasPorResponsabilidade?: { responsabilidade: string; valorBrl: number; percentual: number }[];
  processos: LactalisProcessItem[];
  extendedAnalytics?: ExtendedAnalyticsData;
  // Campos de conveniência no root sincronizados com kpis
  despesasTotaisBrl?: number;
  despesasPagasBrl?: number;
  despesasPendentesBrl?: number;
  totalFobBrl?: number;
  totalFobUsd?: number;
  totalVolumeTon?: number;
  totalEmbarques?: number;
}

export type UserRole = "operacao" | "cliente";
export type UserLanguage = "pt" | "es";

export interface UserSession {
  login: string;
  nome: string;
  role: UserRole;
  language: UserLanguage;
  filterCacOnly: boolean;
  email?: string;
}
