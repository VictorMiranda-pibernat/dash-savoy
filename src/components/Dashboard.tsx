import React, { useState, useMemo, useEffect } from "react";
import { 
  BarChart3, 
  TrendingUp, 
  TrendingDown, 
  Clock, 
  Calendar, 
  Filter, 
  Download, 
  Search, 
  Ship, 
  Truck, 
  Plane, 
  FileText, 
  AlertTriangle, 
  CheckCircle2, 
  Layers, 
  RefreshCw, 
  Moon, 
  Sun, 
  Scale, 
  DollarSign, 
  Building2, 
  MapPin, 
  Package, 
  BookOpen, 
  Eye, 
  HelpCircle,
  Activity,
  ShieldCheck,
  ChevronRight,
  ChevronDown,
  ChevronUp,
  ArrowUpDown,
  Database,
  CalendarRange,
  SlidersHorizontal,
  Presentation,
  LogOut,
  Globe2,
  Receipt,
  X
} from "lucide-react";
import { getTranslation, Language } from "../i18n";
import { 
  ResponsiveContainer, 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  Tooltip, 
  Legend, 
  LineChart, 
  Line, 
  PieChart, 
  Pie, 
  Cell, 
  CartesianGrid, 
  AreaChart, 
  Area,
  ComposedChart 
} from "recharts";
import { generateMockLactalisData } from "../mockLactalisData";
import type { LactalisProcessItem, LactalisDashboardData, FilterOptions, ModalType, TimeWindowPreset, DateFieldTarget } from "../types";
import { KpiCard } from "./KpiCard";
import { ExecutiveBanner } from "./ExecutiveBanner";
import { ProcessDetailModal } from "./ProcessDetailModal";
import { AdminMetricsDictionaryPage } from "./AdminMetricsDictionaryPage";
import { AuditViewMappingPage } from "./AuditViewMappingPage";
import { OperationalGuidePage } from "./OperationalGuidePage";
import { useTheme } from "../App";
import { formatDatePtBr, formatNumberBr, formatCurrencyUsd } from "../utils";
import { 
  computeDashboardDataFromProcesses, 
  calcProcessTotalLeadTime, 
  calcProcessStageLeadTime, 
  computeLeadTimeStageAnalytics 
} from "../analyticsUtils";

interface PaginationControlsProps {
  currentPage: number;
  totalPages: number;
  totalItems: number;
  itemsPerPage: number;
  onPageChange: (page: number) => void;
  onItemsPerPageChange: (items: number) => void;
  colorScheme?: "blue" | "amber" | "rose" | "cyan" | "emerald";
  language?: Language;
}

function PaginationControls({
  currentPage,
  totalPages,
  totalItems,
  itemsPerPage,
  onPageChange,
  onItemsPerPageChange,
  colorScheme = "blue",
  language = "pt"
}: PaginationControlsProps) {
  const startItem = totalItems === 0 ? 0 : (currentPage - 1) * itemsPerPage + 1;
  const endItem = Math.min(currentPage * itemsPerPage, totalItems);
  const isEs = language === "es";

  const getPageNumbers = () => {
    const pages: (number | string)[] = [];
    if (totalPages <= 7) {
      for (let i = 1; i <= totalPages; i++) pages.push(i);
    } else {
      pages.push(1);
      if (currentPage > 3) pages.push("...");
      const start = Math.max(2, currentPage - 1);
      const end = Math.min(totalPages - 1, currentPage + 1);
      for (let i = start; i <= end; i++) pages.push(i);
      if (currentPage < totalPages - 2) pages.push("...");
      pages.push(totalPages);
    }
    return pages;
  };

  const colorClasses = {
    blue: "bg-blue-600 text-white border-blue-500 shadow-md shadow-blue-600/30",
    amber: "bg-amber-600 text-white border-amber-500 shadow-md shadow-amber-600/30",
    rose: "bg-rose-600 text-white border-rose-500 shadow-md shadow-rose-600/30",
    cyan: "bg-cyan-600 text-white border-cyan-500 shadow-md shadow-cyan-600/30",
    emerald: "bg-emerald-600 text-white border-emerald-500 shadow-md shadow-emerald-600/30",
  }[colorScheme];

  return (
    <div className="p-3.5 border-t flex flex-col md:flex-row md:items-center justify-between gap-3 text-xs font-mono" style={{borderColor:'var(--border-base)', background:'var(--bg-card-alt)'}}>
      <div className="flex items-center gap-3 flex-wrap text-slate-400">
        <span>
          {isEs ? "Mostrando " : "Mostrando "}
          <strong className="text-white">{startItem}</strong> - <strong className="text-white">{endItem}</strong> {isEs ? "de " : "de "}
          <strong className="text-white">{totalItems}</strong> {isEs ? "procesos" : "processos"}
        </span>
        <div className="flex items-center gap-1.5 pl-3 border-l border-slate-700">
          <span className="text-[11px] text-slate-400">{isEs ? "Mostrar:" : "Exibir:"}</span>
          <select
            value={itemsPerPage}
            onChange={(e) => {
              onItemsPerPageChange(Number(e.target.value));
              onPageChange(1);
            }}
            className="px-2 py-1 rounded-lg bg-slate-900 border border-slate-700 text-slate-200 text-xs focus:outline-none focus:border-blue-500"
          >
            {[10, 15, 25, 50, 100].map(size => (
              <option key={size} value={size}>{size} / {isEs ? "pág" : "pág"}</option>
            ))}
          </select>
        </div>
      </div>

      <div className="flex items-center gap-1.5 flex-wrap">
        <button
          disabled={currentPage <= 1}
          onClick={() => onPageChange(1)}
          className="px-2.5 py-1 rounded-lg border border-slate-700 bg-slate-900/80 text-slate-300 hover:text-white disabled:opacity-30 disabled:cursor-not-allowed transition-all"
          title={isEs ? "Primera Página" : "Primeira Página"}
        >
          « {isEs ? "Primera" : "Primeira"}
        </button>
        <button
          disabled={currentPage <= 1}
          onClick={() => onPageChange(currentPage - 1)}
          className="px-2.5 py-1 rounded-lg border border-slate-700 bg-slate-900/80 text-slate-300 hover:text-white disabled:opacity-30 disabled:cursor-not-allowed transition-all"
          title={isEs ? "Página Anterior" : "Página Anterior"}
        >
          ‹ {isEs ? "Anterior" : "Anterior"}
        </button>

        <div className="flex items-center gap-1">
          {getPageNumbers().map((p, i) => {
            if (p === "...") {
              return <span key={`ellipsis-${i}`} className="px-1.5 text-slate-500 font-bold">...</span>;
            }
            const isCurrent = p === currentPage;
            return (
              <button
                key={`page-${p}`}
                onClick={() => onPageChange(Number(p))}
                className={`min-w-[28px] h-7 px-2 rounded-lg font-bold text-xs transition-all ${
                  isCurrent
                    ? colorClasses
                    : 'border border-slate-700 bg-slate-900/80 text-slate-300 hover:text-white hover:bg-slate-800'
                }`}
              >
                {p}
              </button>
            );
          })}
        </div>

        <button
          disabled={currentPage >= totalPages}
          onClick={() => onPageChange(currentPage + 1)}
          className="px-2.5 py-1 rounded-lg border border-slate-700 bg-slate-900/80 text-slate-300 hover:text-white disabled:opacity-30 disabled:cursor-not-allowed transition-all"
          title={isEs ? "Siguiente Página" : "Próxima Página"}
        >
          {isEs ? "Siguiente" : "Próxima"} ›
        </button>
        <button
          disabled={currentPage >= totalPages}
          onClick={() => onPageChange(totalPages)}
          className="px-2.5 py-1 rounded-lg border border-slate-700 bg-slate-900/80 text-slate-300 hover:text-white disabled:opacity-30 disabled:cursor-not-allowed transition-all"
          title={isEs ? "Última Página" : "Última Página"}
        >
          {isEs ? "Última" : "Última"} »
        </button>
      </div>
    </div>
  );
}

interface DashboardProps {
  userRole?: string;
  userLogin?: string;
  userName?: string;
  userEmail?: string;
  userLanguage?: "pt" | "es";
  filterCacOnly?: boolean;
  onLogout?: () => void;
}

export function Dashboard({ 
  userRole = "operacao", 
  userLogin, 
  userName, 
  userEmail,
  userLanguage = "pt",
  filterCacOnly = false,
  onLogout 
}: DashboardProps) {
  const { theme, toggleTheme } = useTheme();
  const [currentLang, setCurrentLang] = useState<Language>(() => (userLanguage as Language) || "pt");
  const t = getTranslation(currentLang);

  const [currentMode, setCurrentMode] = useState<"cliente" | "operacao">(() => {
    if (userRole === "cliente") return "cliente";
    if (userRole === "operacao") return "operacao";
    try {
      const saved = localStorage.getItem("lactalis-view-mode");
      if (saved === "cliente" || saved === "operacao") return saved;
    } catch {}
    return "cliente"; // Modo Cliente como padrão elegante
  });
  const [activeTab, setActiveTab] = useState<"visao-geral" | "lead-time" | "despesas" | "documentos" | "ocorrencias" | "guia-operacional" | "dicionario" | "auditoria">("visao-geral");
  const [selectedProcess, setSelectedProcess] = useState<LactalisProcessItem | null>(null);
  const [modalInitialTab, setModalInitialTab] = useState<"geral" | "despesas">("geral");

  const handleModeChange = (mode: "cliente" | "operacao") => {
    setCurrentMode(mode);
    try {
      localStorage.setItem("lactalis-view-mode", mode);
    } catch {}
    if (mode === "cliente" && (activeTab === "auditoria" || activeTab === "dicionario")) {
      setActiveTab("visao-geral");
    }
  };

  // Carregamento de dados (busca da API / BigQuery com fallback automático)
  const [data, setData] = useState<LactalisDashboardData>(() => generateMockLactalisData());
  const [isLoading, setIsLoading] = useState(false);
  const [isFromBigQuery, setIsFromBigQuery] = useState(false);

  const fetchKpiData = async (forceRefresh = false) => {
    setIsLoading(true);
    try {
      const res = await fetch(`/api/lactalis/kpis${forceRefresh ? '?refresh=true' : ''}`);
      if (res.ok) {
        const json = await res.json();
        if (json.success && json.data) {
          setData(json.data);
          setIsFromBigQuery(Boolean(json.fromBigQuery));
        }
      }
    } catch (err) {
      console.warn("Erro ao buscar KPIs da API, mantendo dados locais:", err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchKpiData(false);
  }, []);

  // Recarregar dados
  const handleRefresh = () => {
    fetchKpiData(true);
  };

  // Estados de Filtros Globais & Janela Temporal
  const [janelaPreset, setJanelaPreset] = useState<TimeWindowPreset>("ALL");
  const [dataInicial, setDataInicial] = useState<string>("");
  const [dataFinal, setDataFinal] = useState<string>("");
  const [campoDataRef, setCampoDataRef] = useState<DateFieldTarget>("dataEmissaoNf");
  const [showCustomDateInputs, setShowCustomDateInputs] = useState<boolean>(false);

  const [periodoFiltro, setPeriodoFiltro] = useState<string>("ALL");
  const [filialFiltro, setFilialFiltro] = useState<string>("ALL");
  const [modalFiltro, setModalFiltro] = useState<string>("ALL");
  const [plantaFiltro, setPlantaFiltro] = useState<string>("ALL");
  const [paisFiltro, setPaisFiltro] = useState<string>("ALL");
  const [produtoFiltro, setProdutoFiltro] = useState<string>("ALL");
  const [otdFiltro, setOtdFiltro] = useState<string>("ALL");
  const [ddlFiltro, setDdlFiltro] = useState<string>("ALL");
  const [searchTerm, setSearchTerm] = useState<string>("");

  // Filtro Estrito para Perfil CAC / Lactalises (Apenas processos com sufixo -CAC ou CAC na referência/PO)
  const isCacUser = Boolean(filterCacOnly || userLogin?.toLowerCase() === "lactalises");

  const baseProcessos = useMemo(() => {
    if (isCacUser) {
      return data.processos.filter(p => {
        const ref = String(p.referenciaLace || "").trim().toUpperCase();
        const po = String(p.poCliente || "").trim().toUpperCase();
        const idStr = String(p.id || "").trim().toUpperCase();
        const doc = String(p.numeroDocumento || "").trim().toUpperCase();
        return ref.includes("CAC") || po.includes("CAC") || idStr.includes("CAC") || doc.includes("CAC");
      });
    }
    return data.processos;
  }, [data.processos, isCacUser]);

  // Contagem de processos por Filial Pibernat (FZI: Foz do Iguaçu vs RGD: Rio Grande)
  const filialStats = useMemo(() => {
    let fzi = 0;
    let rgd = 0;
    baseProcessos.forEach(p => {
      const f = p.filial || (p.referenciaLace?.startsWith("RGD") ? "RGD" : "FZI");
      if (f === "RGD") rgd++;
      else fzi++;
    });
    return { fzi, rgd, total: baseProcessos.length };
  }, [baseProcessos]);

  // Paginação por Aba
  const [leadTimePage, setLeadTimePage] = useState(1);
  const [leadTimeItemsPerPage, setLeadTimeItemsPerPage] = useState(10);

  const [despesasPage, setDespesasPage] = useState(1);
  const [despesasItemsPerPage, setDespesasItemsPerPage] = useState(10);
  const [despesasModalFiltro, setDespesasModalFiltro] = useState<ModalType | "ALL">("ALL");
  const [despesasStatusFiltro, setDespesasStatusFiltro] = useState<"ALL" | "PAGO" | "PENDENTE">("ALL");
  const [despesasViewMode, setDespesasViewMode] = useState<"processos" | "itens">("processos");
  const [expandedProcessId, setExpandedProcessId] = useState<string | null>(null);
  const [despesasItensPage, setDespesasItensPage] = useState(1);
  const [despesasItensItemsPerPage, setDespesasItensItemsPerPage] = useState(15);

  const [docsPage, setDocsPage] = useState(1);
  const [docsItemsPerPage, setDocsItemsPerPage] = useState(10);

  const [ocorrenciasPage, setOcorrenciasPage] = useState(1);
  const [ocorrenciasItemsPerPage, setOcorrenciasItemsPerPage] = useState(10);

  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);

  const resetAllPages = () => {
    setCurrentPage(1);
    setLeadTimePage(1);
    setDespesasPage(1);
    setDocsPage(1);
    setOcorrenciasPage(1);
  };

  // Estados Interativos de Drill-down por Aba
  const [leadTimeEtapaSelecionada, setLeadTimeEtapaSelecionada] = useState<number | null>(null);
  const [leadTimeModalFiltro, setLeadTimeModalFiltro] = useState<ModalType | "ALL">("ALL");
  const [leadTimeFaixaFiltro, setLeadTimeFaixaFiltro] = useState<string | null>(null);
  const [docAgingFiltro, setDocAgingFiltro] = useState<string | null>(null);
  const [ocorrenciaFiltro, setOcorrenciaFiltro] = useState<string | null>(null);
  const [tipoProcessoFiltro, setTipoProcessoFiltro] = useState<"ALL" | "EMBARQUE" | "DLV">("EMBARQUE");

  // Listas únicas para os Selects de Filtros
  const plantasList = useMemo(() => Array.from(new Set(baseProcessos.map(p => p.planta))).sort(), [baseProcessos]);
  const paisesList = useMemo(() => Array.from(new Set(baseProcessos.map(p => p.paisDestino))).sort(), [baseProcessos]);
  const produtosList = useMemo(() => Array.from(new Set(baseProcessos.map(p => p.produto))).sort(), [baseProcessos]);
  const mesesList = useMemo(() => Array.from(new Set(baseProcessos.map(p => p.dataEmissaoNf.substring(0, 7)))).sort().reverse(), [baseProcessos]);

  // Data máxima disponível na base para cálculo de períodos relativos
  const maxDataDisponivel = useMemo(() => {
    let max = "2026-09-28";
    baseProcessos.forEach(p => {
      if (p.dataEmissaoNf && p.dataEmissaoNf > max) max = p.dataEmissaoNf;
    });
    return max;
  }, [baseProcessos]);

  // Manipulador de Presets de Janela Temporal
  const handlePresetChange = (preset: TimeWindowPreset) => {
    setJanelaPreset(preset);
    resetAllPages();
    if (preset === "ALL") {
      setDataInicial("");
      setDataFinal("");
      setShowCustomDateInputs(false);
      return;
    }
    if (preset === "CUSTOM") {
      setShowCustomDateInputs(true);
      return;
    }
    setShowCustomDateInputs(false);
    setPeriodoFiltro("ALL");

    const ref = new Date(maxDataDisponivel);
    let dInit = new Date(ref);
    if (preset === "7D") dInit.setDate(ref.getDate() - 7);
    else if (preset === "30D") dInit.setDate(ref.getDate() - 30);
    else if (preset === "90D") dInit.setDate(ref.getDate() - 90);
    else if (preset === "180D") dInit.setDate(ref.getDate() - 180);
    else if (preset === "YTD") dInit = new Date(ref.getFullYear(), 0, 1);

    setDataInicial(dInit.toISOString().substring(0, 10));
    setDataFinal(maxDataDisponivel);
  };

  // Aplicação dos Filtros em Tempo Real sobre os Processos Base
  const processosFiltrados = useMemo(() => {
    return baseProcessos.filter(p => {
      // Filtro de Janela Temporal por Intervalo
      if (dataInicial || dataFinal) {
        const targetDate = p[campoDataRef] || p.dataEmissaoNf;
        if (targetDate) {
          const dateStr = targetDate.substring(0, 10);
          if (dataInicial && dateStr < dataInicial) return false;
          if (dataFinal && dateStr > dataFinal) return false;
        }
      }

      if (periodoFiltro !== "ALL" && !p.dataEmissaoNf.startsWith(periodoFiltro)) return false;
      if (filialFiltro !== "ALL") {
        const pFilial = p.filial || (p.referenciaLace?.startsWith("RGD") ? "RGD" : "FZI");
        if (pFilial !== filialFiltro) return false;
      }
      if (tipoProcessoFiltro === "EMBARQUE" && p.isDlv) return false;
      if (tipoProcessoFiltro === "DLV" && !p.isDlv) return false;
      if (modalFiltro !== "ALL" && p.modal !== modalFiltro) return false;
      if (plantaFiltro !== "ALL" && p.planta !== plantaFiltro) return false;
      if (paisFiltro !== "ALL" && p.paisDestino !== paisFiltro) return false;
      if (produtoFiltro !== "ALL" && p.produto !== produtoFiltro) return false;
      if (otdFiltro !== "ALL" && p.otdStatus !== otdFiltro) return false;
      if (ddlFiltro !== "ALL" && p.ddlStatus !== ddlFiltro) return false;
      if (searchTerm.trim() !== "") {
        const term = searchTerm.toLowerCase();
        const matches = 
          p.referenciaLace.toLowerCase().includes(term) ||
          p.poCliente.toLowerCase().includes(term) ||
          p.cliente.toLowerCase().includes(term) ||
          p.sku.toLowerCase().includes(term) ||
          p.produto.toLowerCase().includes(term) ||
          (p.agenteCargas && p.agenteCargas.toLowerCase().includes(term)) ||
          (p.numeroDocumento && p.numeroDocumento.toLowerCase().includes(term));
        if (!matches) return false;
      }
      return true;
    });
  }, [baseProcessos, dataInicial, dataFinal, campoDataRef, periodoFiltro, filialFiltro, tipoProcessoFiltro, modalFiltro, plantaFiltro, paisFiltro, produtoFiltro, otdFiltro, ddlFiltro, searchTerm]);

  // Agregações Dinâmicas e Reativas para Todos os Gráficos & Abas baseadas nos Processos Filtrados
  const dynamicData = useMemo(() => {
    return computeDashboardDataFromProcesses(processosFiltrados);
  }, [processosFiltrados]);

  // KPIs Dinâmicos vinculados à seleção atual
  const kpisDinamicos = dynamicData.kpis;

  const noPrazoProcessosCount = useMemo(() => {
    return processosFiltrados.filter(p => p.otdStatus === "No Prazo").length;
  }, [processosFiltrados]);

  const totalOcorrenciasCount = useMemo(() => {
    return processosFiltrados.filter(p => p.temOcorrencia || p.canalRfb === "VERMELHO" || p.canalRfb === "LARANJA").length;
  }, [processosFiltrados]);

  const distribuicaoModal = useMemo(() => {
    const total = processosFiltrados.length || 1;
    const modais = ["Marítimo", "Rodoviário", "Aéreo"] as const;
    return modais.map(m => {
      const list = processosFiltrados.filter(p => p.modal === m);
      const vol = list.reduce((acc, p) => acc + (p.pesoLiquidoTon || 0), 0);
      return {
        modal: m,
        embarques: list.length,
        volumeTon: Number(vol.toFixed(1)),
        percentual: Number(((list.length / total) * 100).toFixed(1))
      };
    });
  }, [processosFiltrados]);

  // Helper para obter dados de etapa de lead time de um processo
  const getProcessStageData = (p: LactalisProcessItem, etapaNum: number) => {
    return calcProcessStageLeadTime(p, etapaNum);
  };

  // Analytics Específico Reativo da Etapa Selecionada no Lead Time
  const stageAnalytics = useMemo(() => {
    return computeLeadTimeStageAnalytics(processosFiltrados, leadTimeEtapaSelecionada);
  }, [processosFiltrados, leadTimeEtapaSelecionada]);

  // Processos filtrados para a aba Lead Time
  const processosLeadTime = useMemo(() => {
    return processosFiltrados.filter(p => {
      if (leadTimeModalFiltro !== "ALL" && p.modal !== leadTimeModalFiltro) return false;
      if (leadTimeFaixaFiltro) {
        if (leadTimeEtapaSelecionada) {
          const st = calcProcessStageLeadTime(p, leadTimeEtapaSelecionada);
          const d = st.dias;
          if (leadTimeEtapaSelecionada === 4) {
            if (leadTimeFaixaFiltro.startsWith("< 5") && d >= 5) return false;
            if (leadTimeFaixaFiltro.startsWith("5 a 15") && (d < 5 || d > 15)) return false;
            if (leadTimeFaixaFiltro.startsWith("16 a 25") && (d <= 15 || d > 25)) return false;
            if (leadTimeFaixaFiltro.startsWith("> 25") && d <= 25) return false;
          } else {
            if (leadTimeFaixaFiltro.startsWith("≤ 1.0") && d > 1.0) return false;
            if (leadTimeFaixaFiltro.startsWith("1.1 a 3.0") && (d <= 1.0 || d > 3.0)) return false;
            if (leadTimeFaixaFiltro.startsWith("3.1 a 5.0") && (d <= 3.0 || d > 5.0)) return false;
            if (leadTimeFaixaFiltro.startsWith("> 5.0") && d <= 5.0) return false;
          }
        } else {
          const lt = calcProcessTotalLeadTime(p);
          if (leadTimeFaixaFiltro === "< 5 dias" && lt >= 5) return false;
          if (leadTimeFaixaFiltro === "5 a 15 dias" && (lt < 5 || lt > 15)) return false;
          if (leadTimeFaixaFiltro === "16 a 30 dias" && (lt <= 15 || lt > 30)) return false;
          if (leadTimeFaixaFiltro === "> 30 dias" && lt <= 30) return false;
        }
      }
      return true;
    });
  }, [processosFiltrados, leadTimeModalFiltro, leadTimeFaixaFiltro, leadTimeEtapaSelecionada]);

  // Paginação Lead Time
  const totalLeadTimePages = Math.ceil(processosLeadTime.length / leadTimeItemsPerPage) || 1;
  const paginatedLeadTimeProcesses = useMemo(() => {
    const start = (leadTimePage - 1) * leadTimeItemsPerPage;
    return processosLeadTime.slice(start, start + leadTimeItemsPerPage);
  }, [processosLeadTime, leadTimePage, leadTimeItemsPerPage]);

  // Processos filtrados para a aba Despesas
  const processosDespesas = useMemo(() => {
    return processosFiltrados.filter(p => {
      if (despesasModalFiltro !== "ALL" && p.modal !== despesasModalFiltro) return false;
      const isTotalmentePago = (p.despesasPagasBrl || 0) >= (p.despesasOperacionaisBrl || 0) && (p.despesasOperacionaisBrl || 0) > 0;
      if (despesasStatusFiltro === "PAGO" && !isTotalmentePago) return false;
      if (despesasStatusFiltro === "PENDENTE" && isTotalmentePago) return false;
      return true;
    });
  }, [processosFiltrados, despesasModalFiltro, despesasStatusFiltro]);

  // Paginação Despesas
  const totalDespesasPages = Math.ceil(processosDespesas.length / despesasItemsPerPage) || 1;
  const paginatedDespesasProcesses = useMemo(() => {
    const start = (despesasPage - 1) * despesasItemsPerPage;
    return processosDespesas.slice(start, start + despesasItemsPerPage);
  }, [processosDespesas, despesasPage, despesasItemsPerPage]);

  // Lista Analítica Plana de Todos os Itens Individuais de Despesas (Lançamento a Lançamento)
  const todosItensDespesas = useMemo(() => {
    const list: Array<{
      processoId: string;
      processoRef: string;
      poCliente: string;
      cliente: string;
      paisDestino: string;
      planta: string;
      modal: ModalType;
      id: string;
      codigo: string;
      despesa: string;
      responsabilidade: string;
      valorRs: number;
      valorLiquido: number;
      dataPagamento: string;
      situacao: string;
      isPago: boolean;
      filial: string;
    }> = [];

    processosFiltrados.forEach(p => {
      if (despesasModalFiltro !== "ALL" && p.modal !== despesasModalFiltro) return;

      if (p.despesasItens && p.despesasItens.length > 0) {
        p.despesasItens.forEach((it, idx) => {
          const sitLower = String(it.situacao || "").toLowerCase();
          const isCancelado = sitLower.includes("cancel");
          const isPago = sitLower === "pago" || sitLower.includes("liquid");
          if (isCancelado && despesasStatusFiltro !== "ALL") return;
          if (despesasStatusFiltro === "PAGO" && !isPago) return;
          if (despesasStatusFiltro === "PENDENTE" && isPago) return;

          list.push({
            processoId: p.id,
            processoRef: p.referenciaLace,
            poCliente: p.poCliente,
            cliente: p.cliente,
            paisDestino: p.paisDestino,
            planta: p.planta,
            modal: p.modal,
            id: it.id || `${p.id}-DSP-${idx + 1}`,
            codigo: it.codigo || `DE0${400 + idx}`,
            despesa: it.despesa || "Despesa Operacional",
            responsabilidade: it.responsabilidade || "Comissária",
            valorRs: it.valorRs || 0,
            valorLiquido: it.valorLiquido || it.valorRs || 0,
            dataPagamento: it.dataPagamento || "",
            situacao: it.situacao || (isPago ? "Pago" : "Pendente"),
            isPago,
            filial: p.filial || "FZI"
          });
        });
      } else if ((p.despesasOperacionaisBrl || 0) > 0) {
        const isPago = (p.despesasPagasBrl || 0) >= (p.despesasOperacionaisBrl || 0);
        if (despesasStatusFiltro === "PAGO" && !isPago) return;
        if (despesasStatusFiltro === "PENDENTE" && isPago) return;

        list.push({
          processoId: p.id,
          processoRef: p.referenciaLace,
          poCliente: p.poCliente,
          cliente: p.cliente,
          paisDestino: p.paisDestino,
          planta: p.planta,
          modal: p.modal,
          id: `${p.id}-TOT`,
          codigo: "DE0001",
          despesa: "Despesas Operacionais Consolidadas",
          responsabilidade: "Comissária",
          valorRs: p.despesasOperacionaisBrl || 0,
          valorLiquido: p.despesasPagasBrl || p.despesasOperacionaisBrl || 0,
          dataPagamento: p.dataDesembaraco || p.dataEtd || "",
          situacao: isPago ? "Pago" : "Pendente",
          isPago,
          filial: p.filial || "FZI"
        });
      }
    });

    return list;
  }, [processosFiltrados, despesasModalFiltro, despesasStatusFiltro]);

  const totalValorItensDespesas = useMemo(() => {
    return todosItensDespesas.filter(it => !/cancel/i.test(it.situacao)).reduce((acc, it) => acc + (it.valorRs || 0), 0);
  }, [todosItensDespesas]);

  const totalPagoItensDespesas = useMemo(() => {
    return todosItensDespesas.filter(it => it.isPago).reduce((acc, it) => acc + (it.valorLiquido || it.valorRs || 0), 0);
  }, [todosItensDespesas]);

  const totalPendenteItensDespesas = useMemo(() => {
    return Math.max(0, totalValorItensDespesas - totalPagoItensDespesas);
  }, [totalValorItensDespesas, totalPagoItensDespesas]);

  // Paginação Itens Individuais
  const totalDespesasItensPages = Math.ceil(todosItensDespesas.length / despesasItensItemsPerPage) || 1;
  const paginatedItensDespesas = useMemo(() => {
    const start = (despesasItensPage - 1) * despesasItensItemsPerPage;
    return todosItensDespesas.slice(start, start + despesasItensItemsPerPage);
  }, [todosItensDespesas, despesasItensPage, despesasItensItemsPerPage]);

  // Processos filtrados para a aba Documentos
  const processosDocs = useMemo(() => {
    return processosFiltrados.filter(p => {
      if (!docAgingFiltro) return true;
      if (docAgingFiltro === "0-3 dias" || docAgingFiltro === "0-3") return p.docAgingDias >= 0 && p.docAgingDias <= 3;
      if (docAgingFiltro === "4-7 dias" || docAgingFiltro === "4-7") return p.docAgingDias >= 4 && p.docAgingDias <= 7;
      if (docAgingFiltro === "8-15 dias" || docAgingFiltro === "8-15") return p.docAgingDias >= 8 && p.docAgingDias <= 15;
      if (docAgingFiltro === ">15 dias" || docAgingFiltro === ">15" || docAgingFiltro === "+15 dias") return p.docAgingDias > 15;
      if (docAgingFiltro === "Pendente") return p.docStatus === "Pendente";
      if (docAgingFiltro === "Em Revisão") return p.docStatus === "Em Revisão";
      if (docAgingFiltro === "Emitido") return p.docStatus === "Emitido";
      if (docAgingFiltro === "Enviado ao Cliente") return p.docStatus === "Enviado ao Cliente";
      return true;
    });
  }, [processosFiltrados, docAgingFiltro]);

  // Paginação Documentos
  const totalDocsPages = Math.ceil(processosDocs.length / docsItemsPerPage) || 1;
  const paginatedDocsProcesses = useMemo(() => {
    const start = (docsPage - 1) * docsItemsPerPage;
    return processosDocs.slice(start, start + docsItemsPerPage);
  }, [processosDocs, docsPage, docsItemsPerPage]);

  // Processos filtrados para a aba Ocorrências
  const processosOcorrencias = useMemo(() => {
    return processosFiltrados.filter(p => {
      if (!ocorrenciaFiltro) return p.temOcorrencia || p.canalRfb === "VERMELHO" || p.canalRfb === "LARANJA";
      if (ocorrenciaFiltro === "VERDE") return p.canalRfb === "VERDE";
      if (ocorrenciaFiltro === "LARANJA") return p.canalRfb === "LARANJA";
      if (ocorrenciaFiltro === "VERMELHO") return p.canalRfb === "VERMELHO";
      return p.categoriaOcorrencia === ocorrenciaFiltro || p.motivoOcorrencia?.includes(ocorrenciaFiltro);
    });
  }, [processosFiltrados, ocorrenciaFiltro]);

  // Paginação Ocorrências
  const totalOcorrenciasPages = Math.ceil(processosOcorrencias.length / ocorrenciasItemsPerPage) || 1;
  const paginatedOcorrenciasProcesses = useMemo(() => {
    const start = (ocorrenciasPage - 1) * ocorrenciasItemsPerPage;
    return processosOcorrencias.slice(start, start + ocorrenciasItemsPerPage);
  }, [processosOcorrencias, ocorrenciasPage, ocorrenciasItemsPerPage]);

  // Paginação Embarques
  const totalPages = Math.ceil(processosFiltrados.length / itemsPerPage) || 1;
  const paginatedProcesses = useMemo(() => {
    const start = (currentPage - 1) * itemsPerPage;
    return processosFiltrados.slice(start, start + itemsPerPage);
  }, [processosFiltrados, currentPage, itemsPerPage]);

  // Limpar todos os filtros
  const handleClearFilters = () => {
    setJanelaPreset("ALL");
    setDataInicial("");
    setDataFinal("");
    setShowCustomDateInputs(false);
    setCampoDataRef("dataEmissaoNf");
    setPeriodoFiltro("ALL");
    setFilialFiltro("ALL");
    setTipoProcessoFiltro("ALL");
    setModalFiltro("ALL");
    setPlantaFiltro("ALL");
    setPaisFiltro("ALL");
    setProdutoFiltro("ALL");
    setOtdFiltro("ALL");
    setDdlFiltro("ALL");
    setSearchTerm("");
    setLeadTimeEtapaSelecionada(null);
    setLeadTimeModalFiltro("ALL");
    setLeadTimeFaixaFiltro(null);
    setDocAgingFiltro(null);
    setOcorrenciaFiltro(null);
    resetAllPages();
  };

  // Exportar para CSV
  const handleExportCsv = () => {
    const headers = [
      "Ref LACE",
      "PO Cliente",
      "Tipo Operacao",
      "Cliente",
      "País Destino",
      "Planta",
      "Modal",
      "Produto",
      "SKU",
      "Peso Liq (kg)",
      "Peso Liq (ton)",
      "Valor FOB (USD)",
      "Valor FOB (BRL)",
      "Preco/kg (USD)",
      "Preco/kg (BRL)",
      "Despesas Operacionais (BRL)",
      "Frete Internacional (BRL)",
      "Frete Local (BRL)",
      "Taxas Locais (BRL)",
      "Estadias/Detention (BRL)",
      "Emissão NF",
      "Carregamento",
      "Cut-off DDL",
      "ETD",
      "ETA",
      "OTD Status",
      "DDL Status",
      "Tipo Doc",
      "Status Doc",
      "Aging Doc (dias)",
      "Ocorrência"
    ];

    const rows = processosFiltrados.map(p => [
      `"${p.referenciaLace}"`,
      `"${p.poCliente}"`,
      `"${p.isDlv ? 'DLV Ficta' : 'Embarque Real'}"`,
      `"${p.cliente}"`,
      `"${p.paisDestino}"`,
      `"${p.planta}"`,
      `"${p.modal}"`,
      `"${p.produto}"`,
      `"${p.sku}"`,
      p.pesoLiquidoKg,
      p.pesoLiquidoTon,
      p.valorFobUsd,
      p.valorFobBrl || (p.valorFobUsd * 5.366),
      p.precoKgUsd || (p.pesoLiquidoKg > 0 ? p.valorFobUsd / p.pesoLiquidoKg : 0),
      p.precoKgBrl || (p.pesoLiquidoKg > 0 ? (p.valorFobBrl || p.valorFobUsd * 5.366) / p.pesoLiquidoKg : 0),
      p.despesasOperacionaisBrl || 0,
      p.freteInternacionalBrl || 0,
      p.freteLocalBrl || 0,
      p.taxasLocaisBrl || 0,
      p.estadiasDetentionBrl || 0,
      p.dataEmissaoNf,
      p.dataCarregamentoReal || p.dataCarregamentoPrev,
      p.dataCutOff,
      p.dataEtd,
      p.dataEtaReal || p.dataEtaPrev,
      `"${p.otdStatus}"`,
      `"${p.ddlStatus}"`,
      `"${p.tipoDocumento}"`,
      `"${p.docStatus}"`,
      p.docAgingDias,
      `"${p.temOcorrencia ? (p.motivoOcorrencia || 'Sim') : 'Não'}"`
    ]);

    const csvContent = "data:text/csv;charset=utf-8,\uFEFF" + [headers.join(";"), ...rows.map(e => e.join(";"))].join("\n");
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `Lactalis_KPI_Export_${new Date().toISOString().substring(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Handlers robustos de clique para Gráficos
  const handleMonthFilter = (rawKey?: string, label?: string) => {
    let target = rawKey;
    if (!target && label) {
      const matchInOtd = dynamicData.otdHistorico.find(it => it.mes === label || it.mesKey === label);
      const matchInLt = dynamicData.extendedAnalytics?.leadTimeTendencia?.find(it => it.mes === label || it.mesKey === label);
      const matchInOc = dynamicData.extendedAnalytics?.ocorrenciasTendencia?.find(it => it.mes === label || it.mesKey === label);
      target = matchInOtd?.mesKey || matchInLt?.mesKey || matchInOc?.mesKey;
      if (!target) {
        target = mesesList.find(m => m === label || label.includes(m.split("-")[1]) || m.endsWith(label.slice(-2))) || label;
      }
    }
    if (target) {
      setPeriodoFiltro(prev => prev === target ? "ALL" : target);
      resetAllPages();
    }
  };

  const handleModalFilter = (modal: ModalType | string) => {
    setModalFiltro(prev => prev === modal ? "ALL" : modal);
    resetAllPages();
  };

  const handlePlantaFilter = (planta: string) => {
    const matched = plantasList.find(p => p === planta || p.includes(planta) || planta.includes(p.split("-")[1]?.trim() || p)) || planta;
    setPlantaFiltro(prev => prev === matched ? "ALL" : matched);
    resetAllPages();
  };

  const handlePaisFilter = (pais: string) => {
    setPaisFiltro(prev => prev === pais ? "ALL" : pais);
    resetAllPages();
  };

  const handleStageFilter = (etapaNum: number) => {
    setLeadTimeEtapaSelecionada(prev => prev === etapaNum ? null : etapaNum);
    setLeadTimePage(1);
  };

  const handleLeadTimeFaixaFilter = (faixa: string) => {
    setLeadTimeFaixaFiltro(prev => prev === faixa ? null : faixa);
    setLeadTimePage(1);
  };

  const handleDocAgingFilter = (statusOrFaixa: string) => {
    setDocAgingFiltro(prev => prev === statusOrFaixa ? null : statusOrFaixa);
    setDocsPage(1);
  };

  const handleAgenteFilter = (agente: string) => {
    setSearchTerm(prev => prev === agente ? "" : agente);
    setDocsPage(1);
  };

  const handleOcorrenciaMotivoFilter = (motivo: string) => {
    setOcorrenciaFiltro(prev => prev === motivo ? null : motivo);
    setOcorrenciasPage(1);
  };

  return (
    <div className="min-h-screen transition-colors duration-300 font-sans" style={{background:'var(--bg-app)', color:'var(--text-primary)'}}>
      
      {/* HEADER SUPERIOR EXECUTIVO */}
      <header className="sticky top-0 z-40 border-b backdrop-blur-xl shadow-md" style={{background:'var(--bg-header)', borderColor:'var(--border-base)'}}>
        <div className="max-w-[1700px] mx-auto px-3 sm:px-6 py-2 sm:py-3 flex flex-col md:flex-row md:items-center justify-between gap-3">
          
          {/* Logo & Título */}
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-blue-600 via-indigo-600 to-cyan-400 flex items-center justify-center text-white font-black text-lg shadow-lg shadow-blue-500/30 flex-shrink-0">
              L
            </div>
            <div>
              <div className="flex items-center gap-1.5 sm:gap-2 flex-wrap">
                <span className="text-[10px] font-mono font-bold tracking-widest text-blue-400 uppercase bg-blue-950/90 px-2 py-0.5 rounded border border-blue-800/50">
                  Lactalis do Brasil
                </span>
                {isCacUser && (
                  <span className="text-[10px] font-mono font-bold tracking-wide text-indigo-300 bg-indigo-950/90 px-2 py-0.5 rounded border border-indigo-700/60 flex items-center gap-1">
                    <Globe2 className="w-3 h-3 text-indigo-400" />
                    <span>CAC Mercosur</span>
                  </span>
                )}
                <span className="text-slate-500 text-xs hidden sm:inline">•</span>
                <span className="text-[10px] sm:text-[11px] font-mono text-slate-400 font-semibold hidden sm:inline">
                  {currentMode === "cliente" 
                    ? (isCacUser ? "Portal CAC Cono Sur (ES)" : "Portal Executivo do Cliente") 
                    : "Exportação & Operações Pibernat"}
                </span>
                <span className="text-slate-500 text-xs">•</span>
                <span className={`flex items-center gap-1 text-[10px] font-mono px-2 py-0.5 rounded border ${isFromBigQuery ? 'text-emerald-400 bg-emerald-950/60 border-emerald-800/40' : 'text-amber-400 bg-amber-950/60 border-amber-800/40'}`}>
                  <Database className="w-3 h-3" /> {isFromBigQuery ? `🟢 BQ ${baseProcessos.length} Processos` : `🟡 Base Simulada (${baseProcessos.length})`}
                </span>
              </div>
              <h1 className="text-base sm:text-lg font-black tracking-tight" style={{color:'var(--text-heading)'}}>
                {currentMode === "cliente" 
                  ? (isCacUser ? t.portalTitleCac : t.portalTitleClient) 
                  : t.portalTitleOperation}
              </h1>
            </div>
          </div>

          {/* Seletor de Perfil & Ações Rápidas */}
          <div className="flex items-center gap-2 flex-wrap">
            {/* TOGGLE DE MODO: EXCLUSIVO PARA O PERFIL OPERAÇÃO */}
            {userRole === "operacao" ? (
              <div className="flex items-center bg-slate-900/90 p-1 rounded-xl border border-slate-700/80 text-xs font-mono shadow-inner">
                <button
                  onClick={() => handleModeChange("cliente")}
                  className={`px-3 py-1 rounded-lg font-bold flex items-center gap-1.5 transition-all ${
                    currentMode === "cliente"
                      ? "bg-blue-600 text-white shadow-md shadow-blue-500/30"
                      : "text-slate-400 hover:text-white"
                  }`}
                  title="Modo Cliente: Visão Executiva Limpa para a Lactalis"
                >
                  <span>👔 {t.viewClient}</span>
                </button>
                <button
                  onClick={() => handleModeChange("operacao")}
                  className={`px-3 py-1 rounded-lg font-bold flex items-center gap-1.5 transition-all ${
                    currentMode === "operacao"
                      ? "bg-emerald-600 text-white shadow-md shadow-emerald-500/30"
                      : "text-slate-400 hover:text-white"
                  }`}
                  title="Modo Operação: Acesso Total com Auditoria e Dicionários"
                >
                  <span>🛠️ {t.viewOperation}</span>
                </button>
              </div>
            ) : (
              <div className="flex items-center bg-slate-900/90 px-3 py-1.5 rounded-xl border border-slate-700/80 text-xs font-mono text-blue-300 font-bold shadow-inner">
                <span>👔 {t.viewClient}</span>
              </div>
            )}

            {/* SELETOR DE IDIOMA PT-BR / ES */}
            <div className="flex items-center bg-slate-900/90 p-1 rounded-xl border border-slate-700/80 text-xs font-mono shadow-inner">
              <button
                onClick={() => setCurrentLang("pt")}
                className={`px-2 py-1 rounded-lg font-bold transition-all ${
                  currentLang === "pt"
                    ? "bg-blue-600 text-white shadow-sm"
                    : "text-slate-400 hover:text-white"
                }`}
                title="Português (Brasil)"
              >
                PT
              </button>
              <button
                onClick={() => setCurrentLang("es")}
                className={`px-2 py-1 rounded-lg font-bold transition-all ${
                  currentLang === "es"
                    ? "bg-indigo-600 text-white shadow-sm"
                    : "text-slate-400 hover:text-white"
                }`}
                title="Español (América Latina / CAC)"
              >
                ES
              </button>
            </div>

            <button
              onClick={() => setActiveTab("guia-operacional")}
              className={`px-2.5 py-1.5 rounded-lg text-xs font-mono font-bold border flex items-center gap-1.5 transition-all shadow-sm hover:scale-105 ${
                activeTab === "guia-operacional" ? 'bg-blue-600 text-white border-blue-400' : 'bg-blue-950/80 border-blue-800/60 text-blue-300 hover:bg-blue-900'
              }`}
              title="Ver Padrões de SLA e Dicionário de Status"
            >
              <BookOpen className="w-3.5 h-3.5 text-blue-400" />
              <span>{currentMode === "cliente" ? t.slaStandards : t.operationalGuide}</span>
            </button>

            {/* Botão de Apresentação Executiva em Slides / PDF */}
            <a
              href="/apresentacao"
              target="_blank"
              rel="noopener noreferrer"
              className="px-2.5 py-1.5 rounded-lg text-xs font-mono font-bold border flex items-center gap-1.5 transition-all shadow-sm hover:scale-105 bg-indigo-950/80 hover:bg-indigo-900 border-indigo-700/80 text-indigo-300 hover:text-white"
              title="Abrir Apresentação Executiva em Slides 16:9 / Salvar em PDF"
            >
              <Presentation className="w-3.5 h-3.5 text-indigo-400" />
              <span className="hidden sm:inline">{t.presentation}</span>
            </a>

            {/* Botão de Auditoria exclusivo para Modo Operação */}
            {currentMode === "operacao" && (
              <button
                onClick={() => setActiveTab("auditoria")}
                className={`px-2.5 py-1.5 rounded-lg text-xs font-mono font-bold border flex items-center gap-1.5 transition-all shadow-sm hover:scale-105 ${
                  activeTab === "auditoria" ? 'bg-emerald-600 text-white border-emerald-400' : 'bg-emerald-950/80 border-emerald-800/60 text-emerald-300 hover:bg-emerald-900'
                }`}
                title="Ver Matriz de Auditoria da View BigQuery"
              >
                <Database className="w-3.5 h-3.5 text-emerald-400" />
                <span className="hidden sm:inline">{t.viewAudit}</span>
              </button>
            )}

            <button
              onClick={handleExportCsv}
              className="px-2.5 py-1.5 rounded-lg text-xs font-mono font-bold border flex items-center gap-1.5 transition-all shadow-sm hover:scale-105 bg-blue-600 hover:bg-blue-500 text-white border-blue-400"
              title="Exportar Base Filtrada em CSV"
            >
              <Download className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">{t.exportCsv} ({processosFiltrados.length})</span>
            </button>

            <button
              onClick={handleRefresh}
              disabled={isLoading}
              className="p-1.5 rounded-lg border transition-all text-slate-400 hover:text-white"
              style={{background:'var(--bg-card-alt)', borderColor:'var(--border-base)'}}
              title={t.refreshData}
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin text-blue-400' : ''}`} />
            </button>

            <button
              onClick={toggleTheme}
              className="p-1.5 rounded-lg border transition-all text-slate-400 hover:text-white"
              style={{background:'var(--bg-card-alt)', borderColor:'var(--border-base)'}}
              title={theme === 'dark' ? t.toggleThemeLight : t.toggleThemeDark}
            >
              {theme === 'dark' ? <Sun className="w-3.5 h-3.5 text-amber-400" /> : <Moon className="w-3.5 h-3.5 text-blue-400" />}
            </button>

            {/* BOTÃO DE LOGOUT / SAIR */}
            {onLogout && (
              <button
                onClick={onLogout}
                className="p-1.5 rounded-lg border transition-all text-rose-400 hover:text-white hover:bg-rose-600 border-rose-900/60 bg-rose-950/40"
                title={t.logout}
              >
                <LogOut className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

        </div>

        {/* NAVEGAÇÃO POR ABAS (DESIGN MODERNO SEGMENTED PILL) */}
        <div className="max-w-[1700px] mx-auto px-3 sm:px-6 py-2.5 border-t" style={{borderColor:'var(--border-subtle)'}}>
          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar py-0.5">
            {(currentMode === "cliente" ? [
              { 
                id: "visao-geral", 
                label: t.tabOverview, 
                badge: `${processosFiltrados.length}`,
                icon: BarChart3,
                color: "text-blue-400"
              },
              { 
                id: "lead-time", 
                label: t.tabLeadTime, 
                icon: Clock,
                color: "text-cyan-400"
              },
              { 
                id: "despesas", 
                label: t.tabExpenses, 
                badge: `R$ ${formatNumberBr((dynamicData.despesasTotaisBrl || 0) / 1000, 0)}k`,
                icon: Receipt,
                color: "text-rose-400"
              },
              { 
                id: "documentos", 
                label: t.tabDocuments, 
                icon: FileText,
                color: "text-indigo-400"
              },
              { 
                id: "ocorrencias", 
                label: t.tabIncidents, 
                icon: AlertTriangle,
                color: "text-amber-400"
              },
              { 
                id: "guia-operacional", 
                label: t.tabOperationalGuide, 
                icon: BookOpen,
                color: "text-emerald-400"
              },
            ] : [
              { 
                id: "visao-geral", 
                label: t.tabOverview, 
                badge: `${processosFiltrados.length}`,
                icon: BarChart3,
                color: "text-blue-400"
              },
              { 
                id: "lead-time", 
                label: t.tabLeadTime, 
                icon: Clock,
                color: "text-cyan-400"
              },
              { 
                id: "despesas", 
                label: t.tabExpenses, 
                badge: `R$ ${formatNumberBr((dynamicData.despesasTotaisBrl || 0) / 1000, 0)}k`,
                icon: Receipt,
                color: "text-rose-400"
              },
              { 
                id: "documentos", 
                label: t.tabDocuments, 
                icon: FileText,
                color: "text-indigo-400"
              },
              { 
                id: "ocorrencias", 
                label: t.tabIncidents, 
                icon: AlertTriangle,
                color: "text-amber-400"
              },
              { 
                id: "guia-operacional", 
                label: t.tabOperationalGuide, 
                icon: BookOpen,
                color: "text-emerald-400"
              },
              { 
                id: "auditoria", 
                label: t.tabAudit, 
                icon: Database,
                color: "text-purple-400"
              },
              { 
                id: "dicionario", 
                label: t.tabDictionary, 
                icon: ShieldCheck,
                color: "text-teal-400"
              },
            ]).map(tab => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id as any)}
                  className={`group px-3.5 sm:px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all duration-200 flex items-center gap-2 whitespace-nowrap flex-shrink-0 shadow-sm ${
                    isActive
                      ? "bg-gradient-to-r from-blue-600 via-blue-700 to-indigo-600 text-white shadow-lg shadow-blue-600/30 ring-1 ring-blue-400"
                      : "bg-slate-900/70 hover:bg-slate-800 text-slate-300 hover:text-white border border-slate-700/60"
                  }`}
                >
                  <Icon className={`w-4 h-4 transition-transform group-hover:scale-110 ${isActive ? "text-white" : tab.color}`} />
                  <span>{tab.label}</span>
                  {tab.badge && (
                    <span className={`px-2 py-0.5 rounded-full text-[10px] font-mono font-bold ${
                      isActive ? "bg-white/20 text-white border border-white/30" : "bg-blue-950 text-blue-300 border border-blue-800"
                    }`}>
                      {tab.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      </header>

      {/* CONTEÚDO PRINCIPAL */}
      <main className="max-w-[1700px] mx-auto p-4 sm:p-6 space-y-6">
        
        {/* BARRA DE FILTROS MULTIDIMENSIONAIS & JANELA TEMPORAL */}
        {activeTab !== "auditoria" && activeTab !== "dicionario" && (
          <div className="glass-panel rounded-2xl p-4 sm:p-5 shadow-xl space-y-4" style={{background:'var(--bg-card)', borderColor:'var(--border-base)'}}>
            
            {/* LINHA 1: CABEÇALHO DO FILTRO COM SELETOR DE FILIAL, PRESETS DA JANELA TEMPORAL & BUSCA RÁPIDA */}
            <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-3 pb-3 border-b" style={{borderColor:'var(--border-subtle)'}}>
              <div className="flex items-center gap-3 flex-wrap">
                
                {/* SELETOR EXECUTIVO DE FILIAL PIBERNAT (FZI vs RGD) */}
                <div className="flex items-center gap-1.5 p-1 rounded-xl bg-slate-900/90 border border-slate-700/70 shadow-sm">
                  <span className="text-[10px] font-mono font-bold uppercase text-slate-400 pl-2 pr-1 flex items-center gap-1">
                    <Building2 className="w-3.5 h-3.5 text-amber-400" /> Filial:
                  </span>
                  <button
                    onClick={() => { setFilialFiltro("ALL"); resetAllPages(); }}
                    className={`px-2.5 py-1 rounded-lg text-xs font-mono font-bold transition-all ${
                      filialFiltro === "ALL"
                        ? 'bg-blue-600 text-white shadow-md shadow-blue-500/30'
                        : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    Todas ({filialStats.total})
                  </button>
                  <button
                    onClick={() => { setFilialFiltro("FZI"); resetAllPages(); }}
                    className={`px-2.5 py-1 rounded-lg text-xs font-mono font-bold flex items-center gap-1.5 transition-all ${
                      filialFiltro === "FZI"
                        ? 'bg-amber-600 text-white shadow-md shadow-amber-500/30'
                        : 'text-amber-400 hover:text-amber-300'
                    }`}
                    title="Filial Foz do Iguaçu (FZI) - Transporte Rodoviário & Mercosul"
                  >
                    <span>🚚 FZI (Foz)</span>
                    <span className="text-[10px] px-1.5 py-0.5 rounded bg-amber-950/80 border border-amber-700/60 font-mono text-amber-200">
                      {filialStats.fzi}
                    </span>
                  </button>
                  <button
                    onClick={() => { setFilialFiltro("RGD"); resetAllPages(); }}
                    className={`px-2.5 py-1 rounded-lg text-xs font-mono font-bold flex items-center gap-1.5 transition-all ${
                      filialFiltro === "RGD"
                        ? 'bg-cyan-600 text-white shadow-md shadow-cyan-500/30'
                        : 'text-cyan-400 hover:text-cyan-300'
                    }`}
                    title="Filial Rio Grande (RGD) - Transporte Marítimo & Longo Curso"
                  >
                    <span>🚢 RGD (Rio Grande)</span>
                    <span className="text-[10px] px-1.5 py-0.5 rounded bg-cyan-950/80 border border-cyan-700/60 font-mono text-cyan-200">
                      {filialStats.rgd}
                    </span>
                  </button>
                </div>

                {/* Janela Temporal & Presets */}
                <div className="flex items-center gap-1.5 flex-wrap pl-1">
                  <div className="flex items-center gap-1 text-xs font-mono font-bold text-slate-300">
                    <CalendarRange className="w-3.5 h-3.5 text-blue-400" />
                    <span className="hidden sm:inline">{currentLang === "es" ? "Ventana:" : "Janela:"}</span>
                  </div>

                  {[
                    { id: "ALL", label: currentLang === "es" ? "Total" : "Total" },
                    { id: "7D", label: "7D" },
                    { id: "30D", label: "30D" },
                    { id: "90D", label: "90D" },
                    { id: "180D", label: "180D" },
                    { id: "YTD", label: "2026 (YTD)" },
                    { id: "CUSTOM", label: currentLang === "es" ? "📅 Fecha" : "📅 Data" },
                  ].map(preset => {
                    const isActive = janelaPreset === preset.id;
                    return (
                      <button
                        key={preset.id}
                        onClick={() => handlePresetChange(preset.id as TimeWindowPreset)}
                        className={`px-2 py-1 rounded-lg text-[11px] font-mono font-bold transition-all ${
                          isActive 
                            ? 'bg-blue-600 text-white shadow-md shadow-blue-500/30 border border-blue-400' 
                            : 'bg-slate-900/80 hover:bg-slate-800 text-slate-300 border border-slate-700/60'
                        }`}
                      >
                        {preset.label}
                      </button>
                    );
                  })}
                </div>

                {(filialFiltro !== "ALL" || janelaPreset !== "ALL" || dataInicial || dataFinal || periodoFiltro !== "ALL" || modalFiltro !== "ALL" || plantaFiltro !== "ALL" || paisFiltro !== "ALL" || produtoFiltro !== "ALL" || otdFiltro !== "ALL" || ddlFiltro !== "ALL" || searchTerm !== "" || leadTimeEtapaSelecionada !== null || leadTimeFaixaFiltro !== null || leadTimeModalFiltro !== "ALL" || docAgingFiltro !== null || ocorrenciaFiltro !== null) && (
                  <button
                    onClick={handleClearFilters}
                    className="text-[11px] text-rose-400 hover:text-rose-300 font-mono font-semibold underline ml-1 transition-colors"
                  >
                    {t.clearFilters}
                  </button>
                )}
              </div>

              {/* Busca Rápida */}
              <div className="relative w-full xl:w-80">
                <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  placeholder={t.searchPlaceholder}
                  value={searchTerm}
                  onChange={e => { setSearchTerm(e.target.value); resetAllPages(); }}
                  className="w-full pl-9 pr-3 py-1.5 rounded-xl border text-xs font-mono focus:outline-none focus:border-blue-500 shadow-inner"
                  style={{background:'var(--bg-card-alt)', borderColor:'var(--border-base)', color:'var(--text-primary)'}}
                />
              </div>
            </div>

            {/* LINHA 2: CONTROLES EXPANDIDOS DE DATA CUSTOMIZADA (QUANDO ATIVO) */}
            {(showCustomDateInputs || janelaPreset !== "ALL") && (
              <div className="p-3 rounded-xl border flex flex-col md:flex-row md:items-center justify-between gap-3 text-xs font-mono animate-fadeIn" style={{background:'var(--bg-card-alt)', borderColor:'var(--border-base)'}}>
                <div className="flex items-center gap-3 flex-wrap">
                  <span className="text-slate-400 font-bold flex items-center gap-1.5">
                    <SlidersHorizontal className="w-3.5 h-3.5 text-cyan-400" /> {currentLang === "es" ? "Parámetros de la Ventana:" : "Parâmetros da Janela:"}
                  </span>
                  
                  <div className="flex items-center gap-2">
                    <span className="text-[11px] text-slate-400">{currentLang === "es" ? "Desde:" : "De:"}</span>
                    <input
                      type="date"
                      value={dataInicial}
                      onChange={e => { setDataInicial(e.target.value); setJanelaPreset("CUSTOM"); setShowCustomDateInputs(true); resetAllPages(); }}
                      className="py-1 px-2 rounded-lg border text-xs font-mono bg-slate-900 border-slate-700 text-white focus:outline-none focus:border-blue-500"
                    />
                  </div>

                  <div className="flex items-center gap-2">
                    <span className="text-[11px] text-slate-400">{currentLang === "es" ? "Hasta:" : "Até:"}</span>
                    <input
                      type="date"
                      value={dataFinal}
                      onChange={e => { setDataFinal(e.target.value); setJanelaPreset("CUSTOM"); setShowCustomDateInputs(true); resetAllPages(); }}
                      className="py-1 px-2 rounded-lg border text-xs font-mono bg-slate-900 border-slate-700 text-white focus:outline-none focus:border-blue-500"
                    />
                  </div>

                  <div className="flex items-center gap-2 pl-2 border-l border-slate-700">
                    <span className="text-[11px] text-slate-400">{currentLang === "es" ? "Hito de Referencia:" : "Marco de Referência:"}</span>
                    <select
                      value={campoDataRef}
                      onChange={e => { setCampoDataRef(e.target.value as DateFieldTarget); resetAllPages(); }}
                      className="py-1 px-2 rounded-lg border text-xs font-mono bg-slate-900 border-slate-700 text-cyan-300 focus:outline-none"
                    >
                      <option value="dataEmissaoNf">{currentLang === "es" ? "Emisión Factura (Inicio)" : "Emissão NF (Início)"}</option>
                      <option value="dataEtd">{currentLang === "es" ? "Salida / Embarque (ETD)" : "Partida / Embarque (ETD)"}</option>
                      <option value="dataEtaPrev">{currentLang === "es" ? "Llegada a Destino (ETA)" : "Chegada no Destino (ETA)"}</option>
                      <option value="dataDesembaraco">{currentLang === "es" ? "Despacho Aduanero / DU-E" : "Desembaraço Aduaneiro / DU-E"}</option>
                    </select>
                  </div>
                </div>

                <div className="text-[11px] text-slate-400">
                  {currentLang === "es" 
                    ? `Filtrando ${processosFiltrados.length} de ${data.processos.length} procesos` 
                    : `Filtrando ${processosFiltrados.length} de ${data.processos.length} processos`}
                </div>
              </div>
            )}

            {/* LINHA 3: GRID DE FILTROS MULTIDIMENSIONAIS */}
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-8 gap-2.5 pt-1">
              {/* Filtro Filial */}
              <div>
                <label className="text-[10px] font-mono text-slate-400 block mb-1">{currentLang === "es" ? "Sucursal Pibernat" : "Filial Pibernat"}</label>
                <select
                  value={filialFiltro}
                  onChange={e => { setFilialFiltro(e.target.value); resetAllPages(); }}
                  className="w-full py-1.5 px-2 rounded-lg border text-xs font-mono focus:outline-none focus:border-blue-500 font-semibold"
                  style={{background:'var(--bg-card-alt)', borderColor:'var(--border-base)', color:'var(--text-primary)'}}
                >
                  <option value="ALL">{currentLang === "es" ? `Todas las Sucursales (${filialStats.total})` : `Todas as Filiais (${filialStats.total})`}</option>
                  <option value="FZI">FZI - Foz do Iguaçu ({filialStats.fzi})</option>
                  <option value="RGD">RGD - Rio Grande ({filialStats.rgd})</option>
                </select>
              </div>

              {/* Filtro Mês */}
              <div>
                <label className="text-[10px] font-mono text-slate-400 block mb-1">{currentLang === "es" ? "Mes Emisión" : "Mês Emissão"}</label>
                <select
                  value={periodoFiltro}
                  onChange={e => { setPeriodoFiltro(e.target.value); resetAllPages(); }}
                  className="w-full py-1.5 px-2 rounded-lg border text-xs font-mono focus:outline-none focus:border-blue-500"
                  style={{background:'var(--bg-card-alt)', borderColor:'var(--border-base)', color:'var(--text-primary)'}}
                >
                  <option value="ALL">{currentLang === "es" ? "Todos los Meses" : "Todos os Meses"}</option>
                  {mesesList.map(m => (
                    <option key={m} value={m}>{m}</option>
                  ))}
                </select>
              </div>

              {/* Filtro Modal */}
              <div>
                <label className="text-[10px] font-mono text-slate-400 block mb-1">{t.modal}</label>
                <select
                  value={modalFiltro}
                  onChange={e => { setModalFiltro(e.target.value); resetAllPages(); }}
                  className="w-full py-1.5 px-2 rounded-lg border text-xs font-mono focus:outline-none focus:border-blue-500"
                  style={{background:'var(--bg-card-alt)', borderColor:'var(--border-base)', color:'var(--text-primary)'}}
                >
                  <option value="ALL">{t.allModals}</option>
                  <option value="Marítimo">{t.maritime}</option>
                  <option value="Rodoviário">{t.road}</option>
                  <option value="Aéreo">{t.air}</option>
                </select>
              </div>

              {/* Filtro Planta */}
              <div>
                <label className="text-[10px] font-mono text-slate-400 block mb-1">{t.plant}</label>
                <select
                  value={plantaFiltro}
                  onChange={e => { setPlantaFiltro(e.target.value); resetAllPages(); }}
                  className="w-full py-1.5 px-2 rounded-lg border text-xs font-mono focus:outline-none focus:border-blue-500"
                  style={{background:'var(--bg-card-alt)', borderColor:'var(--border-base)', color:'var(--text-primary)'}}
                >
                  <option value="ALL">{t.allPlants}</option>
                  {plantasList.map(pl => (
                    <option key={pl} value={pl}>{pl}</option>
                  ))}
                </select>
              </div>

              {/* Filtro País Destino */}
              <div>
                <label className="text-[10px] font-mono text-slate-400 block mb-1">{t.country}</label>
                <select
                  value={paisFiltro}
                  onChange={e => { setPaisFiltro(e.target.value); resetAllPages(); }}
                  className="w-full py-1.5 px-2 rounded-lg border text-xs font-mono focus:outline-none focus:border-blue-500"
                  style={{background:'var(--bg-card-alt)', borderColor:'var(--border-base)', color:'var(--text-primary)'}}
                >
                  <option value="ALL">{t.allCountries}</option>
                  {paisesList.map(pa => (
                    <option key={pa} value={pa}>{pa}</option>
                  ))}
                </select>
              </div>

              {/* Filtro Produto */}
              <div>
                <label className="text-[10px] font-mono text-slate-400 block mb-1">{t.product}</label>
                <select
                  value={produtoFiltro}
                  onChange={e => { setProdutoFiltro(e.target.value); resetAllPages(); }}
                  className="w-full py-1.5 px-2 rounded-lg border text-xs font-mono focus:outline-none focus:border-blue-500"
                  style={{background:'var(--bg-card-alt)', borderColor:'var(--border-base)', color:'var(--text-primary)'}}
                >
                  <option value="ALL">{t.allProducts}</option>
                  {produtosList.map(pr => (
                    <option key={pr} value={pr}>{pr}</option>
                  ))}
                </select>
              </div>

              {/* Filtro OTD */}
              <div>
                <label className="text-[10px] font-mono text-slate-400 block mb-1">{t.otdStatus}</label>
                <select
                  value={otdFiltro}
                  onChange={e => { setOtdFiltro(e.target.value); resetAllPages(); }}
                  className="w-full py-1.5 px-2 rounded-lg border text-xs font-mono focus:outline-none focus:border-blue-500"
                  style={{background:'var(--bg-card-alt)', borderColor:'var(--border-base)', color:'var(--text-primary)'}}
                >
                  <option value="ALL">{t.allOtd}</option>
                  <option value="No Prazo">{currentLang === "es" ? "A Tiempo (SLA OK)" : "No Prazo (SLA OK)"}</option>
                  <option value="Atrasado">{currentLang === "es" ? "Con Retraso (Desvío)" : "Atrasado (Desvio)"}</option>
                  <option value="Em Andamento">{currentLang === "es" ? "En Curso / Tránsito" : "Em Andamento"}</option>
                </select>
              </div>

              {/* Filtro DDL */}
              <div>
                <label className="text-[10px] font-mono text-slate-400 block mb-1">{t.ddlStatus}</label>
                <select
                  value={ddlFiltro}
                  onChange={e => { setDdlFiltro(e.target.value); resetAllPages(); }}
                  className="w-full py-1.5 px-2 rounded-lg border text-xs font-mono focus:outline-none focus:border-blue-500"
                  style={{background:'var(--bg-card-alt)', borderColor:'var(--border-base)', color:'var(--text-primary)'}}
                >
                  <option value="ALL">{t.allDdl}</option>
                  <option value="Cumprido">{currentLang === "es" ? "DDL Cumplido" : "DDL Cumprido"}</option>
                  <option value="Perdido">{currentLang === "es" ? "DDL Vencido" : "DDL Perdido"}</option>
                  <option value="Pendente">{currentLang === "es" ? "DDL Pendiente" : "DDL Pendente"}</option>
                </select>
              </div>

              {/* Filtro Tipo de Processo (Embarque Real vs DLV) */}
              <div>
                <label className="text-[10px] font-mono text-slate-400 block mb-1">{currentLang === "es" ? "Tipo de Proceso" : "Tipo de Processo"}</label>
                <select
                  value={tipoProcessoFiltro}
                  onChange={e => { setTipoProcessoFiltro(e.target.value as any); resetAllPages(); }}
                  className="w-full py-1.5 px-2 rounded-lg border text-xs font-mono focus:outline-none focus:border-blue-500"
                  style={{background:'var(--bg-card-alt)', borderColor:'var(--border-base)', color:'var(--text-primary)'}}
                >
                  <option value="ALL">{currentLang === "es" ? "Todos los Procesos (562)" : "Todos os Processos (562)"}</option>
                  <option value="EMBARQUE">{currentLang === "es" ? "Solo Embarques Reales (479)" : "Apenas Embarques Reais (479)"}</option>
                  <option value="DLV">{currentLang === "es" ? "Solo DLVs Ficta (83)" : "Apenas DLVs Ficta (83)"}</option>
                </select>
              </div>
            </div>

            {/* LINHA 4: BADGES DE FILTROS INTERATIVOS ATIVOS (COM DISMISS RÁPIDO) */}
            {(filialFiltro !== "ALL" || tipoProcessoFiltro !== "ALL" || periodoFiltro !== "ALL" || modalFiltro !== "ALL" || plantaFiltro !== "ALL" || paisFiltro !== "ALL" || produtoFiltro !== "ALL" || otdFiltro !== "ALL" || ddlFiltro !== "ALL" || searchTerm !== "" || leadTimeEtapaSelecionada !== null || leadTimeFaixaFiltro !== null || leadTimeModalFiltro !== "ALL" || docAgingFiltro !== null || ocorrenciaFiltro !== null) && (
              <div className="pt-2 border-t flex items-center gap-2 flex-wrap text-xs font-mono" style={{borderColor:'var(--border-subtle)'}}>
                <span className="text-[10px] font-bold uppercase text-slate-400 flex items-center gap-1">
                  <Filter className="w-3 h-3 text-blue-400" /> {t.activeFilters}
                </span>

                {tipoProcessoFiltro !== "ALL" && (
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-purple-950 border border-purple-700 text-purple-300 text-[11px]">
                    Tipo: {tipoProcessoFiltro === "EMBARQUE" ? (currentLang === "es" ? "Embarques Reales" : "Embarques Reais") : "DLVs Ficta"}
                    <button onClick={() => { setTipoProcessoFiltro("ALL"); resetAllPages(); }} className="hover:text-white"><X className="w-3 h-3" /></button>
                  </span>
                )}

                {filialFiltro !== "ALL" && (
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-blue-950 border border-blue-700 text-blue-300 text-[11px]">
                    {currentLang === "es" ? "Sucursal:" : "Filial:"} {filialFiltro === "FZI" ? "Foz do Iguaçu (FZI)" : "Rio Grande (RGD)"}
                    <button onClick={() => { setFilialFiltro("ALL"); resetAllPages(); }} className="hover:text-white"><X className="w-3 h-3" /></button>
                  </span>
                )}

                {periodoFiltro !== "ALL" && (
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-blue-950 border border-blue-700 text-blue-300 text-[11px]">
                    {currentLang === "es" ? "Mes:" : "Mês:"} {periodoFiltro}
                    <button onClick={() => { setPeriodoFiltro("ALL"); resetAllPages(); }} className="hover:text-white"><X className="w-3 h-3" /></button>
                  </span>
                )}

                {modalFiltro !== "ALL" && (
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-cyan-950 border border-cyan-700 text-cyan-300 text-[11px]">
                    Modal: {modalFiltro}
                    <button onClick={() => { setModalFiltro("ALL"); resetAllPages(); }} className="hover:text-white"><X className="w-3 h-3" /></button>
                  </span>
                )}

                {plantaFiltro !== "ALL" && (
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-purple-950 border border-purple-700 text-purple-300 text-[11px]">
                    Planta: {plantaFiltro}
                    <button onClick={() => { setPlantaFiltro("ALL"); resetAllPages(); }} className="hover:text-white"><X className="w-3 h-3" /></button>
                  </span>
                )}

                {paisFiltro !== "ALL" && (
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-cyan-950 border border-cyan-700 text-cyan-300 text-[11px]">
                    {currentLang === "es" ? "País:" : "País:"} {paisFiltro}
                    <button onClick={() => { setPaisFiltro("ALL"); resetAllPages(); }} className="hover:text-white"><X className="w-3 h-3" /></button>
                  </span>
                )}

                {produtoFiltro !== "ALL" && (
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-emerald-950 border border-emerald-700 text-emerald-300 text-[11px]">
                    {currentLang === "es" ? "Producto:" : "Produto:"} {produtoFiltro}
                    <button onClick={() => { setProdutoFiltro("ALL"); resetAllPages(); }} className="hover:text-white"><X className="w-3 h-3" /></button>
                  </span>
                )}

                {otdFiltro !== "ALL" && (
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-indigo-950 border border-indigo-700 text-indigo-300 text-[11px]">
                    OTD: {otdFiltro}
                    <button onClick={() => { setOtdFiltro("ALL"); resetAllPages(); }} className="hover:text-white"><X className="w-3 h-3" /></button>
                  </span>
                )}

                {ddlFiltro !== "ALL" && (
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-amber-950 border border-amber-700 text-amber-300 text-[11px]">
                    DDL: {ddlFiltro}
                    <button onClick={() => { setDdlFiltro("ALL"); resetAllPages(); }} className="hover:text-white"><X className="w-3 h-3" /></button>
                  </span>
                )}

                {leadTimeEtapaSelecionada !== null && (
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-blue-950 border border-blue-700 text-blue-300 text-[11px]">
                    {currentLang === "es" ? "Etapa" : "Etapa"} {leadTimeEtapaSelecionada}: {dynamicData.leadTimeEtapas[leadTimeEtapaSelecionada - 1]?.etapa?.split(". ")[1] || `Etapa ${leadTimeEtapaSelecionada}`}
                    <button onClick={() => { setLeadTimeEtapaSelecionada(null); setLeadTimePage(1); }} className="hover:text-white"><X className="w-3 h-3" /></button>
                  </span>
                )}

                {leadTimeFaixaFiltro !== null && (
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-purple-950 border border-purple-700 text-purple-300 text-[11px]">
                    {currentLang === "es" ? "Rango Lead Time:" : "Faixa Lead Time:"} {leadTimeFaixaFiltro}
                    <button onClick={() => { setLeadTimeFaixaFiltro(null); setLeadTimePage(1); }} className="hover:text-white"><X className="w-3 h-3" /></button>
                  </span>
                )}

                {docAgingFiltro !== null && (
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-amber-950 border border-amber-700 text-amber-300 text-[11px]">
                    Documentos: {docAgingFiltro}
                    <button onClick={() => { setDocAgingFiltro(null); setDocsPage(1); }} className="hover:text-white"><X className="w-3 h-3" /></button>
                  </span>
                )}

                {ocorrenciaFiltro !== null && (
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-rose-950 border border-rose-700 text-rose-300 text-[11px]">
                    Ocorrência/Canal: {ocorrenciaFiltro}
                    <button onClick={() => { setOcorrenciaFiltro(null); setOcorrenciasPage(1); }} className="hover:text-white"><X className="w-3 h-3" /></button>
                  </span>
                )}

                {searchTerm !== "" && (
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-slate-900 border border-slate-700 text-slate-300 text-[11px]">
                    Busca: "{searchTerm}"
                    <button onClick={() => { setSearchTerm(""); resetAllPages(); }} className="hover:text-white"><X className="w-3 h-3" /></button>
                  </span>
                )}

                <button
                  onClick={handleClearFilters}
                  className="px-2 py-0.5 rounded bg-rose-950/80 hover:bg-rose-900 border border-rose-700 text-rose-300 text-[10px] font-bold transition-all ml-auto"
                >
                  Limpar Todos
                </button>
              </div>
            )}
          </div>
        )}

        {/* ============================================================ */}
        {/* ABA 1: VISÃO GERAL & OTD                                     */}
        {/* ============================================================ */}
        {activeTab === "visao-geral" && (
          <div className="space-y-6 animate-fadeIn">
            
            {/* BANNER EXECUTIVO LACTALIS EXCLUSIVO NA VISÃO GERAL */}
            <ExecutiveBanner 
              processes={processosFiltrados} 
              clientName={isCacUser ? "Lactalis Latinoamérica - Cono Sur (CAC)" : "Lactalis do Brasil - Exportação"} 
              language={currentLang}
            />

            {/* GRID DE CARDS KPI EXECUTIVOS */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <KpiCard
                title={currentLang === "es" ? "Puntualidad de Entrega (OTD)" : "Pontualidade de Entrega (OTD)"}
                value={`${kpisDinamicos?.otdTaxaPercent ?? 95.0}%`}
                target={currentLang === "es" ? "Meta: ≥ 95.0%" : "Meta: ≥ 95.0%"}
                status={(kpisDinamicos?.otdTaxaPercent ?? 95) >= 95 ? "positive" : (kpisDinamicos?.otdTaxaPercent ?? 95) >= 90 ? "warning" : "negative"}
                icon={TrendingUp}
                trend={{ value: currentLang === "es" ? "+1.8% vs mes ant." : "+1.8% vs mês ant.", isPositive: true }}
                subtitle={currentLang === "es" ? `${noPrazoProcessosCount} de ${processosFiltrados.length} procesos a tiempo` : `${noPrazoProcessosCount} de ${processosFiltrados.length} processos no prazo`}
                onClick={() => setOtdFiltro(prev => prev === "No Prazo" ? "ALL" : "No Prazo")}
              />

              <KpiCard
                title={currentLang === "es" ? "Lead Time Promedio Total" : "Lead Time Médio Total"}
                value={`${kpisDinamicos?.leadTimeMedioGeralDias ?? 24.5} ${t.days}`}
                target={currentLang === "es" ? "Meta: ≤ 25.0 días" : "Meta: ≤ 25.0 dias"}
                status={(kpisDinamicos?.leadTimeMedioGeralDias ?? 25) <= 25 ? "positive" : "warning"}
                icon={Clock}
                trend={{ value: currentLang === "es" ? "-1.2 días vs promedio" : "-1.2 dias vs média", isPositive: true }}
                subtitle={currentLang === "es" ? "Desde emisión NF hasta entrega en planta" : "Do EX0050 (Emissão NF) até a entrega final"}
                onClick={() => setActiveTab("lead-time")}
              />

              <KpiCard
                title={currentLang === "es" ? "Cumplimiento DDL Documental" : "Cumprimento DDL Documental"}
                value={`${kpisDinamicos?.cumprimentoDdlPercent ?? 98.0}%`}
                target={currentLang === "es" ? "Meta: ≥ 98.0%" : "Meta: ≥ 98.0%"}
                status={(kpisDinamicos?.cumprimentoDdlPercent ?? 98) >= 98 ? "positive" : "warning"}
                icon={FileText}
                trend={{ value: currentLang === "es" ? "+0.5% este mes" : "+0.5% este mês", isPositive: true }}
                subtitle={currentLang === "es" ? `${dynamicData.docAging?.find(a => a.faixa === '0-3 dias')?.quantidade || 0} docs emitidos en hasta 3 días` : `${dynamicData.docAging?.find(a => a.faixa === '0-3 dias')?.quantidade || 0} docs emitidos em até 3 dias`}
                onClick={() => setActiveTab("documentos")}
              />

              <KpiCard
                title={currentLang === "es" ? "Tasa de Incidencias Aduaneras" : "Taxa de Ocorrências Aduaneiras"}
                value={`${kpisDinamicos?.taxaOcorrenciasPercent ?? 0}%`}
                target={currentLang === "es" ? "Meta: ≤ 2.0%" : "Meta: ≤ 2.0%"}
                status={(kpisDinamicos?.taxaOcorrenciasPercent ?? 0) <= 2.0 ? "positive" : "negative"}
                icon={AlertTriangle}
                trend={{ value: currentLang === "es" ? "-0.4% vs mes ant." : "-0.4% vs mês ant.", isPositive: true }}
                subtitle={currentLang === "es" ? `${totalOcorrenciasCount} procesos con canal RFB o desvío` : `${totalOcorrenciasCount} processos com canal RFB ou desvio`}
                onClick={() => setActiveTab("ocorrencias")}
              />
            </div>

            {/* GRÁFICOS PRINCIPAIS: HISTÓRICO OTD & DISTRIBUIÇÃO POR MODAL */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              
              {/* Gráfico de Evolução Mensal do OTD (Interativo com clique) */}
              <div className="lg:col-span-2 glass-panel rounded-2xl p-5 shadow-xl space-y-4" style={{background:'var(--bg-card)', borderColor:'var(--border-base)'}}>
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-sm font-mono font-bold uppercase tracking-wider text-slate-200 flex items-center gap-2">
                      <BarChart3 className="w-4 h-4 text-blue-400" /> Evolução Mensal do OTD vs Meta (95%)
                    </h3>
                    <p className="text-xs text-slate-400">Clique em qualquer mês para filtrar todo o painel</p>
                  </div>
                  <span className="text-xs font-mono font-bold text-emerald-400 bg-emerald-950/80 px-2.5 py-1 rounded-lg border border-emerald-800">
                    SLA Médio: {kpisDinamicos?.otdTaxaPercent ?? 95}%
                  </span>
                </div>

                <div className="h-[280px] w-full cursor-pointer" title="Clique no gráfico para filtrar por mês">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart 
                      data={dynamicData.otdHistorico} 
                      margin={{ top: 15, right: 20, left: -10, bottom: 5 }}
                      onClick={(e: any) => {
                        const item = e?.activePayload?.[0]?.payload;
                        handleMonthFilter(item?.mesKey, item?.mes || e?.activeLabel);
                      }}
                    >
                      <CartesianGrid strokeDasharray="3 3" stroke="#334155" opacity={0.5} />
                      <XAxis dataKey="mes" stroke="#94a3b8" fontSize={11} />
                      <YAxis domain={[0, 100]} stroke="#94a3b8" fontSize={11} tickFormatter={(v) => `${v}%`} />
                      <Tooltip 
                        contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '0.75rem', fontSize: '12px', fontFamily: 'monospace' }}
                        formatter={(val: any, name: any) => [`${val}%`, name === 'Meta (95%)' ? 'Meta Estabelecida' : 'OTD Realizado (Clique p/ filtrar)']}
                      />
                      <Legend wrapperStyle={{ fontSize: '11px', fontFamily: 'monospace' }} />
                      <Line type="monotone" dataKey="meta" stroke="#ef4444" strokeDasharray="5 5" strokeWidth={2} name="Meta (95%)" dot={false} />
                      <Line 
                        type="monotone" 
                        dataKey="otd" 
                        stroke="#3b82f6" 
                        strokeWidth={3} 
                        name="OTD Realizado" 
                        activeDot={{ 
                          r: 7, 
                          fill: '#60a5fa', 
                          cursor: 'pointer',
                          onClick: (_, p: any) => handleMonthFilter(p?.payload?.mesKey, p?.payload?.mes)
                        }} 
                      />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </div>

              {/* Gráfico de Distribuição por Modal (Interativo com clique) */}
              <div className="glass-panel rounded-2xl p-5 shadow-xl space-y-4" style={{background:'var(--bg-card)', borderColor:'var(--border-base)'}}>
                <div>
                  <h3 className="text-sm font-mono font-bold uppercase tracking-wider text-slate-200 flex items-center gap-2">
                    <Ship className="w-4 h-4 text-cyan-400" /> Distribuição por Modal de Transporte
                  </h3>
                  <p className="text-xs text-slate-400">Clique no gráfico ou nos cards abaixo para filtrar</p>
                </div>

                <div className="h-[220px] w-full cursor-pointer">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={distribuicaoModal}
                        cx="50%"
                        cy="50%"
                        innerRadius={55}
                        outerRadius={80}
                        paddingAngle={5}
                        dataKey="volumeTon"
                        cursor="pointer"
                        onClick={(entry: any) => {
                          if (entry && entry.modal) {
                            setModalFiltro(prev => prev === entry.modal ? "ALL" : entry.modal);
                            resetAllPages();
                          }
                        }}
                      >
                        {distribuicaoModal.map((entry, index) => (
                          <Cell 
                            key={`cell-${index}`} 
                            fill={entry.modal === 'Marítimo' ? '#06b6d4' : entry.modal === 'Rodoviário' ? '#f59e0b' : '#6366f1'} 
                            stroke={modalFiltro === entry.modal ? '#ffffff' : 'none'}
                            strokeWidth={modalFiltro === entry.modal ? 3 : 0}
                          />
                        ))}
                      </Pie>
                      <Tooltip 
                        contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '0.75rem', fontSize: '12px', fontFamily: 'monospace' }}
                        formatter={(val: any, name: any, item: any) => [`${formatNumberBr(Number(val), 1)} Toneladas (Clique p/ filtrar)`, item.payload.modal]}
                      />
                    </PieChart>
                  </ResponsiveContainer>
                </div>

                <div className="grid grid-cols-3 gap-2 pt-2 border-t border-slate-800 text-center">
                  {distribuicaoModal.map(m => {
                    const isSelected = modalFiltro === m.modal;
                    return (
                      <div 
                        key={m.modal} 
                        onClick={() => {
                          setModalFiltro(prev => prev === m.modal ? "ALL" : m.modal);
                          resetAllPages();
                        }}
                        className={`p-2 rounded-xl cursor-pointer transition-all ${
                          isSelected 
                            ? 'bg-cyan-950 border-2 border-cyan-400 shadow-md shadow-cyan-500/20 ring-1 ring-cyan-400' 
                            : 'bg-slate-900/60 border border-slate-800/80 hover:bg-slate-800 hover:border-slate-700'
                        }`}
                        title="Clique para filtrar por este modal"
                      >
                        <div className="text-[10px] font-mono text-slate-400 flex items-center justify-center gap-1">
                          {isSelected && <span className="w-1.5 h-1.5 rounded-full bg-cyan-400"></span>}
                          {m.modal}
                        </div>
                        <div className="text-xs font-mono font-bold text-white mt-0.5">{m.percentual}%</div>
                        <div className="text-[10px] font-mono text-cyan-400">{m.embarques} emb.</div>
                      </div>
                    );
                  })}
                </div>
              </div>

            </div>

            {/* SEGUNDA LINHA: TOP PLANTAS EXPORTADORAS & TOP PAÍSES DESTINO */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              
              {/* Top Plantas Exportadoras (Interativo com clique) */}
              <div className="glass-panel rounded-2xl p-5 shadow-xl space-y-4" style={{background:'var(--bg-card)', borderColor:'var(--border-base)'}}>
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-sm font-mono font-bold uppercase tracking-wider text-slate-200 flex items-center gap-2">
                      <Building2 className="w-4 h-4 text-purple-400" /> Volume Exportado por Planta Lactalis
                    </h3>
                    <p className="text-xs text-slate-400">Clique em qualquer planta para filtrar os embarques</p>
                  </div>
                  <span className="text-xs font-mono text-purple-300 font-bold">{dynamicData.volumePorPlanta.length} Unidades</span>
                </div>

                <div className="space-y-2">
                  {dynamicData.volumePorPlanta.map((item, idx) => {
                    const maxVol = Math.max(...dynamicData.volumePorPlanta.map(v => v.volumeTon)) || 1;
                    const pct = Math.round((item.volumeTon / maxVol) * 100);
                    const isSelected = plantaFiltro === item.planta;
                    return (
                      <div 
                        key={item.planta} 
                        onClick={() => {
                          setPlantaFiltro(prev => prev === item.planta ? "ALL" : item.planta);
                          resetAllPages();
                        }}
                        className={`space-y-1 p-2 rounded-xl cursor-pointer transition-all ${
                          isSelected 
                            ? 'bg-purple-950/80 border border-purple-400 shadow-md ring-1 ring-purple-400' 
                            : 'hover:bg-slate-900/80 border border-transparent hover:border-slate-800'
                        }`}
                        title="Clique para filtrar por esta planta"
                      >
                        <div className="flex items-center justify-between text-xs font-mono">
                          <span className="text-white font-bold flex items-center gap-1.5">
                            {isSelected && <span className="w-2 h-2 rounded-full bg-purple-400 animate-pulse"></span>}
                            {idx + 1}. {item.planta}
                          </span>
                          <span className="text-purple-300 font-bold">{formatNumberBr(item.volumeTon, 1)} t ({item.embarques} emb.)</span>
                        </div>
                        <div className="w-full bg-slate-800/80 rounded-full h-2.5 overflow-hidden">
                          <div 
                            className="bg-gradient-to-r from-purple-500 to-indigo-400 h-full rounded-full transition-all duration-500" 
                            style={{ width: `${pct}%` }} 
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Top Países de Destino e OTD (Interativo com clique) */}
              <div className="glass-panel rounded-2xl p-5 shadow-xl space-y-4" style={{background:'var(--bg-card)', borderColor:'var(--border-base)'}}>
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-sm font-mono font-bold uppercase tracking-wider text-slate-200 flex items-center gap-2">
                      <MapPin className="w-4 h-4 text-cyan-400" /> Top Destinos & Pontualidade (OTD)
                    </h3>
                    <p className="text-xs text-slate-400">Clique em qualquer país para filtrar todo o painel</p>
                  </div>
                  <span className="text-xs font-mono text-cyan-300 font-bold">{dynamicData.volumePorPais.length} Países</span>
                </div>

                <div className="w-full">
                  <table className="w-full table-fixed text-left text-xs font-mono">
                    <thead>
                      <tr className="border-b text-slate-400 text-[10px] uppercase font-bold" style={{borderColor:'var(--border-subtle)'}}>
                        <th className="py-2.5 px-2.5 w-[32%]">País de Destino</th>
                        <th className="py-2.5 px-2 w-[24%]">Volume (Ton)</th>
                        <th className="py-2.5 px-1.5 w-[16%]">Embarques</th>
                        <th className="py-2.5 px-1.5 w-[14%]">OTD (%)</th>
                        <th className="py-2.5 px-1.5 w-[14%]">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y" style={{borderColor:'var(--border-subtle)'}}>
                      {dynamicData.volumePorPais.slice(0, 6).map(p => {
                        const isSelected = paisFiltro === p.pais;
                        return (
                          <tr 
                            key={p.pais} 
                            onClick={() => {
                              setPaisFiltro(prev => prev === p.pais ? "ALL" : p.pais);
                              resetAllPages();
                            }}
                            className={`cursor-pointer transition-colors ${
                              isSelected 
                                ? 'bg-cyan-950/70 font-bold text-white' 
                                : 'hover:bg-slate-800/60'
                            }`}
                            title="Clique para filtrar por este país"
                          >
                            <td className="py-2 px-2.5 font-bold text-white flex items-center gap-1.5 truncate" title={p.pais}>
                              <span className={`w-2 h-2 rounded-full shrink-0 ${isSelected ? 'bg-cyan-300 ring-2 ring-cyan-400' : 'bg-cyan-400'}`}></span>
                              <span className="truncate">{p.pais}</span>
                            </td>
                            <td className="py-2 px-2 text-purple-300 font-bold truncate">{formatNumberBr(p.volumeTon, 1)} t</td>
                            <td className="py-2 px-1.5 text-slate-300 truncate">{p.embarques} emb.</td>
                            <td className="py-2 px-1.5 font-bold text-emerald-400">{p.otd}%</td>
                            <td className="py-2 px-1.5">
                              <span className={`px-1.5 py-0.5 rounded text-[10px] font-bold inline-block ${
                                p.otd >= 90 ? 'bg-emerald-950 text-emerald-300 border border-emerald-800' : 'bg-amber-950 text-amber-300 border border-amber-800'
                              }`}>
                                {p.otd >= 90 ? 'OK' : 'Alerta'}
                              </span>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>

            </div>

            {/* TERCEIRA LINHA: TABELA OPERACIONAL DE EMBARQUES INTEGRADA NA VISÃO GERAL */}
            <div className="rounded-2xl border shadow-xl overflow-hidden mt-6" style={{background:'var(--bg-card)', borderColor:'var(--border-base)'}}>
              <div className="p-4 border-b flex flex-col sm:flex-row sm:items-center justify-between gap-3" style={{borderColor:'var(--border-base)'}}>
                <div>
                  <h3 className="text-sm font-mono font-bold uppercase tracking-wider text-white flex items-center gap-2">
                    <Layers className="w-4 h-4 text-blue-400" /> {t.operationalShipmentReport}
                  </h3>
                  <p className="text-[11px] text-slate-400">
                    {t.showingProcessesFiltered
                      .replace('{0}', String(paginatedProcesses.length))
                      .replace('{1}', String(processosFiltrados.length))
                      .replace('{2}', String(currentPage))
                      .replace('{3}', String(totalPages))}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-xs font-mono font-bold px-2.5 py-1 rounded-lg bg-blue-950/80 text-blue-300 border border-blue-800">
                    {processosFiltrados.length} {t.syncedProcesses}
                  </span>
                </div>
              </div>

              {/* Tabela de Embarques Compacta e 100% Responsiva sem Quebra de Layout */}
              <div className="w-full">
                <table className="w-full table-fixed text-left text-xs font-mono">
                  <thead>
                    <tr className="border-b text-slate-400 text-[10px] uppercase font-bold tracking-wider" style={{background:'var(--bg-card-alt)', borderColor:'var(--border-base)'}}>
                      <th className="py-2.5 px-2.5 w-[18%]">{t.colBranchProcessPo}</th>
                      <th className="py-2.5 px-2 w-[16%]">{t.colPlantDest}</th>
                      <th className="py-2.5 px-1.5 w-[8%]">{t.colModal}</th>
                      <th className="py-2.5 px-2 w-[14%]">{t.colProductVolume}</th>
                      <th className="py-2.5 px-2 w-[10%]">{t.colPriceKg}</th>
                      <th className="py-2.5 px-2 w-[14%]">{t.colExpenses}</th>
                      <th className="py-2.5 px-2 w-[11%]">{t.colDatesNfEta}</th>
                      <th className="py-2.5 px-1.5 w-[5%]">{t.colOtd}</th>
                      <th className="py-2.5 px-1.5 w-[4%] text-center">{t.colAction}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y" style={{borderColor:'var(--border-subtle)'}}>
                    {paginatedProcesses.map(p => {
                      const isFzi = (p.filial === 'FZI' || p.referenciaLace.startsWith('FZI'));
                      return (
                        <tr 
                          key={p.id} 
                          className="hover:bg-blue-950/20 transition-colors cursor-pointer"
                          onClick={() => setSelectedProcess(p)}
                        >
                          <td className="py-2 px-2.5">
                            <div className="flex items-center gap-1.5 min-w-0">
                              <span className={`px-1.5 py-0.5 rounded text-[9px] font-bold border shrink-0 ${
                                isFzi
                                  ? 'bg-amber-950/90 text-amber-300 border-amber-700/80' 
                                  : 'bg-cyan-950/90 text-cyan-300 border-cyan-700/80'
                              }`} title={`Filial: ${isFzi ? 'Foz do Iguaçu (FZI)' : 'Rio Grande (RGD)'}`}>
                                {isFzi ? 'FZI' : 'RGD'}
                              </span>
                              <span className="font-bold text-blue-400 truncate text-xs" title={p.referenciaLace}>{p.referenciaLace}</span>
                              {p.isDlv && (
                                <span className="px-1 py-0.2 rounded text-[8px] font-bold bg-purple-950 text-purple-300 border border-purple-700 shrink-0">DLV</span>
                              )}
                            </div>
                            <span className="text-[10px] text-slate-400 block truncate pl-7" title={p.poCliente}>{p.poCliente}</span>
                          </td>
                          <td className="py-2 px-2">
                            <span className="text-slate-200 font-semibold block truncate" title={p.planta}>{p.planta.split(" - ")[1] || p.planta}</span>
                            <span className="text-[10px] text-slate-400 block truncate" title={`${p.paisDestino} • ${p.cliente}`}>{p.paisDestino} • {p.cliente}</span>
                          </td>
                          <td className="py-2 px-1.5">
                            <span className={`px-1.5 py-0.5 rounded text-[10px] font-bold border inline-block ${
                              p.modal === 'Marítimo' ? 'bg-cyan-950 text-cyan-300 border-cyan-800' :
                              p.modal === 'Rodoviário' ? 'bg-amber-950 text-amber-300 border-amber-800' :
                              'bg-indigo-950 text-indigo-300 border-indigo-800'
                            }`}>
                              {p.modal === 'Marítimo' ? t.maritime : p.modal === 'Rodoviário' ? t.road : t.air}
                            </span>
                          </td>
                          <td className="py-2 px-2">
                            <span className="text-slate-200 block truncate" title={p.produto}>{p.produto}</span>
                            <span className="text-[10px] text-purple-300 font-bold block truncate">{formatNumberBr(p.pesoLiquidoTon, 1)} t ({formatCurrencyUsd(p.valorFobUsd)})</span>
                          </td>
                          <td className="py-2 px-2">
                            <span className="text-emerald-300 font-bold block text-xs truncate">
                              {p.pesoLiquidoKg > 0 && p.valorFobUsd > 0
                                ? `${formatCurrencyUsd(p.precoKgUsd || (p.valorFobUsd / p.pesoLiquidoKg))}/kg`
                                : "-"}
                            </span>
                            <span className="text-[10px] text-slate-400 block truncate">
                              {p.pesoLiquidoKg > 0 && p.valorFobUsd > 0
                                ? `R$ ${formatNumberBr((p.valorFobBrl || (p.valorFobUsd * 5.366)) / p.pesoLiquidoKg, 2)}/kg`
                                : ""}
                            </span>
                          </td>
                          <td className="py-2 px-2">
                            <span className="text-amber-300 font-bold text-xs block truncate" title={`Total Despesas: R$ ${formatNumberBr(p.despesasOperacionaisBrl || 0, 2)}`}>
                              R$ {formatNumberBr(p.despesasOperacionaisBrl || 0, 0)}
                            </span>
                            <div className="text-[9px] text-slate-400 flex items-center gap-1 truncate" title={`Frete Int: R$ ${formatNumberBr(p.freteInternacionalBrl || 0)} | Frete Local: R$ ${formatNumberBr(p.freteLocalBrl || 0)} | Taxas: R$ ${formatNumberBr(p.taxasLocaisBrl || 0)} | Estadias: R$ ${formatNumberBr(p.estadiasDetentionBrl || 0)}`}>
                              {(p.freteInternacionalBrl ?? 0) > 0 && <span>F.Int: {formatNumberBr((p.freteInternacionalBrl || 0) / 1000, 1)}k</span>}
                              {(p.freteLocalBrl ?? 0) > 0 && <span>F.Loc: {formatNumberBr((p.freteLocalBrl || 0) / 1000, 1)}k</span>}
                              {(p.taxasLocaisBrl ?? 0) > 0 && <span>Taxas: {formatNumberBr((p.taxasLocaisBrl || 0) / 1000, 1)}k</span>}
                              {(p.estadiasDetentionBrl ?? 0) > 0 && <span className="text-rose-400 font-bold">Est: {formatNumberBr((p.estadiasDetentionBrl || 0) / 1000, 1)}k</span>}
                              {!(p.despesasOperacionaisBrl > 0) && <span className="text-slate-500">{t.noExpenses}</span>}
                            </div>
                          </td>
                          <td className="py-2 px-2">
                            <span className="text-slate-300 block text-[11px] truncate">NF: {formatDatePtBr(p.dataEmissaoNf)}</span>
                            <span className="text-[10px] text-slate-400 block truncate">ETA: {formatDatePtBr(p.dataEtaReal || p.dataEtaPrev)}</span>
                          </td>
                          <td className="py-2 px-1.5">
                            <span className={`px-1.5 py-0.5 rounded text-[10px] font-bold border inline-block ${
                              p.otdStatus === 'No Prazo' ? 'bg-emerald-950 text-emerald-300 border-emerald-800' :
                              p.otdStatus === 'Atrasado' ? 'bg-rose-950 text-rose-300 border-rose-800' :
                              'bg-blue-950 text-blue-300 border-blue-800'
                            }`}>
                              {p.otdStatus === 'No Prazo' ? t.onTime : p.otdStatus === 'Atrasado' ? t.delayed : t.inTransit}
                            </span>
                          </td>
                          <td className="py-2 px-1.5 text-center" onClick={e => { e.stopPropagation(); setSelectedProcess(p); }}>
                            <button className="px-2 py-1 rounded-lg bg-blue-600/20 hover:bg-blue-600 text-blue-300 hover:text-white text-[10px] font-bold transition-all" title={t.viewDetails}>
                              {currentLang === 'es' ? 'Ver' : 'Ver'}
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              {/* PAGINAÇÃO INTERATIVA TAB VISÃO GERAL */}
              <PaginationControls
                currentPage={currentPage}
                totalPages={totalPages}
                totalItems={processosFiltrados.length}
                itemsPerPage={itemsPerPage}
                onPageChange={setCurrentPage}
                onItemsPerPageChange={setItemsPerPage}
                colorScheme="blue"
                language={currentLang}
              />
            </div>

          </div>
        )}

        {/* ============================================================ */}
        {/* ABA 2: LEAD TIME POR ETAPA (INTERATIVO COM DRILL-DOWN)       */}
        {/* ============================================================ */}
        {activeTab === "lead-time" && (
          <div className="space-y-6 animate-fadeIn">
            <div className="glass-panel rounded-2xl p-6 shadow-xl space-y-6" style={{background:'var(--bg-card)', borderColor:'var(--border-base)'}}>
              
              {/* Header da Aba Lead Time */}
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
                <div>
                  <span className="text-[10px] font-mono font-bold uppercase tracking-widest text-blue-400 bg-blue-950 px-2.5 py-0.5 rounded border border-blue-800/50">
                    {currentLang === "es" ? "Análisis Detallado de SLA e Hitos Operativos" : "Análise Detalhada de SLA & Marcos Operacionais"}
                  </span>
                  <h3 className="text-xl font-black tracking-tight text-white mt-1 flex items-center gap-2">
                    <Clock className="w-5 h-5 text-blue-400" /> {currentLang === "es" ? "Lead Time Promedio por Etapa Logística" : "Lead Time Médio por Etapa Logística"}
                  </h3>
                  <p className="text-xs text-slate-400 mt-0.5">
                    {t.clickStageToFilter}
                  </p>
                </div>

                {/* Filtro de Modal de Lead Time */}
                <div className="flex items-center gap-2">
                  <span className="text-[11px] font-mono text-slate-400 uppercase font-bold">{t.modal}:</span>
                  <div className="flex items-center bg-slate-900/90 rounded-xl p-1 border border-slate-800 text-xs font-mono">
                    {(["ALL", "Marítimo", "Rodoviário", "Aéreo"] as const).map(m => (
                      <button
                        key={m}
                        onClick={() => { setLeadTimeModalFiltro(m); setLeadTimePage(1); }}
                        className={`px-3 py-1 rounded-lg font-bold transition-all ${
                          leadTimeModalFiltro === m 
                            ? 'bg-blue-600 text-white shadow' 
                            : 'text-slate-400 hover:text-white'
                        }`}
                      >
                        {m === "ALL" ? (currentLang === "es" ? "Todos" : "Todos") : m === "Marítimo" ? t.maritime : m === "Rodoviário" ? t.road : t.air}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* CARDS CLICÁVEIS DAS 5 ETAPAS DO FUNIL DE LEAD TIME */}
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-5 gap-3.5">
                {dynamicData.leadTimeEtapas.map((etapa, idx) => {
                  const etapaNum = idx + 1;
                  const isSelected = leadTimeEtapaSelecionada === etapaNum;
                  return (
                    <div 
                      key={etapa.etapa} 
                      onClick={() => {
                        setLeadTimeEtapaSelecionada(prev => prev === etapaNum ? null : etapaNum);
                        setLeadTimePage(1);
                      }}
                      className={`rounded-xl p-4 border space-y-2.5 relative cursor-pointer transition-all duration-200 transform hover:-translate-y-0.5 ${
                        isSelected 
                          ? 'bg-blue-950/60 border-blue-400 shadow-xl shadow-blue-500/20 ring-1 ring-blue-400' 
                          : 'bg-slate-950/80 border-slate-800 hover:border-blue-500/50 hover:bg-slate-900/90'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] font-mono font-bold uppercase text-slate-400">
                          {currentLang === "es" ? `Etapa ${etapaNum}` : `Etapa ${etapaNum}`}
                        </span>
                        <span className={`px-2 py-0.5 rounded text-[10px] font-mono font-bold ${
                          etapa.status === 'No Prazo' ? 'bg-emerald-950 text-emerald-300 border border-emerald-800' : 'bg-amber-950 text-amber-300 border border-amber-800'
                        }`}>
                          {etapa.status === 'No Prazo' ? t.onTime : t.delayed}
                        </span>
                      </div>

                      <div>
                        <h4 className="text-xs font-bold text-white font-mono leading-tight flex items-center gap-1.5">
                          {isSelected && <span className="w-2 h-2 rounded-full bg-blue-400 animate-pulse"></span>}
                          {etapa.etapa}
                        </h4>
                        <p className="text-[11px] text-slate-400 mt-1 font-sans line-clamp-2">{etapa.descricao}</p>
                      </div>

                      <div className="pt-2 border-t border-slate-800/80 flex items-baseline justify-between">
                        <div>
                          <span className="text-2xl font-black font-mono text-blue-400">{etapa.diasMedios}</span>
                          <span className="text-xs font-mono text-slate-400 ml-1">{t.days}</span>
                        </div>
                        <span className="text-[10px] font-mono text-slate-400">{t.target}: {etapa.metaDias}d</span>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* BANNER REATIVO DE ETAPA SELECIONADA */}
              {leadTimeEtapaSelecionada !== null && (
                <div className="rounded-xl p-4 border bg-blue-950/40 border-blue-500/50 shadow-lg shadow-blue-500/10 flex flex-col md:flex-row md:items-center justify-between gap-4 animate-fadeIn">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="px-2 py-0.5 rounded bg-blue-600 text-white font-mono font-bold text-xs">
                        {currentLang === "es" ? `Etapa ${leadTimeEtapaSelecionada} Seleccionada` : `Etapa ${leadTimeEtapaSelecionada} Selecionada`}
                      </span>
                      <span className="text-white font-bold text-sm">
                        {stageAnalytics.etapaNome}
                      </span>
                    </div>
                    <p className="text-xs text-slate-300">{stageAnalytics.descricao}</p>
                  </div>

                  <div className="flex items-center gap-3 flex-wrap">
                    <div className="px-3 py-1.5 rounded-lg bg-slate-900/90 border border-slate-700 text-center">
                      <div className="text-[10px] font-mono text-slate-400">{currentLang === "es" ? "Promedio Real" : "Média Real"}</div>
                      <div className="text-sm font-mono font-bold text-cyan-400">{stageAnalytics.diasMedios} {t.days}</div>
                    </div>

                    <div className="px-3 py-1.5 rounded-lg bg-slate-900/90 border border-slate-700 text-center">
                      <div className="text-[10px] font-mono text-slate-400">{currentLang === "es" ? "Meta SLA" : "Meta SLA"}</div>
                      <div className="text-sm font-mono font-bold text-rose-400">{stageAnalytics.metaDias} {t.days}</div>
                    </div>

                    <div className="px-3 py-1.5 rounded-lg bg-slate-900/90 border border-slate-700 text-center">
                      <div className="text-[10px] font-mono text-slate-400">{currentLang === "es" ? "Cumplimiento SLA" : "Cumprimento SLA"}</div>
                      <div className="text-sm font-mono font-bold text-emerald-400">{stageAnalytics.compliancePercent}%</div>
                    </div>

                    <button
                      onClick={() => { setLeadTimeEtapaSelecionada(null); setLeadTimePage(1); }}
                      className="px-3 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 hover:text-white text-xs font-mono font-bold border border-slate-600 transition-all flex items-center gap-1.5"
                    >
                      <X className="w-3.5 h-3.5 text-rose-400" /> {currentLang === "es" ? "Ver Todas las Etapas" : "Ver Todas as Etapas"}
                    </button>
                  </div>
                </div>
              )}

              {/* GRID DE NOVOS GRÁFICOS DA ABA LEAD TIME (100% REATIVOS À ETAPA) */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 pt-2">
                
                {/* Gráfico 1: Comparativo Realizado vs Meta por Etapa (Interativo com clique) */}
                <div className="glass-panel rounded-xl p-5 border space-y-3" style={{background:'var(--bg-card-alt)', borderColor:'var(--border-base)'}}>
                  <div className="flex items-center justify-between">
                    <div>
                      <h4 className="text-xs font-mono font-bold uppercase text-slate-200 flex items-center gap-1.5">
                        <BarChart3 className="w-3.5 h-3.5 text-cyan-400" /> {currentLang === "es" ? "Lead Time Real vs Meta de SLA" : "Lead Time Real vs Meta de SLA"}
                      </h4>
                      <p className="text-[11px] text-slate-400">{t.clickBarToFilter}</p>
                    </div>
                  </div>

                  <div className="h-[220px] w-full cursor-pointer" title={t.clickBarToFilter}>
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart 
                        data={dynamicData.leadTimeEtapas.map((e, i) => {
                          const etapaNum = i + 1;
                          const isSelected = leadTimeEtapaSelecionada === etapaNum;
                          return {
                            etapa: `E${etapaNum}`,
                            nomeCompleto: e.etapa,
                            Real: e.diasMedios,
                            Meta: e.metaDias,
                            etapaNum: etapaNum,
                            isSelected
                          };
                        })} 
                        margin={{ top: 10, right: 10, left: -20, bottom: 5 }}
                        onClick={(entry: any) => {
                          const eNum = entry?.activePayload?.[0]?.payload?.etapaNum;
                          if (eNum) handleStageFilter(eNum);
                        }}
                      >
                        <CartesianGrid strokeDasharray="3 3" stroke="#334155" opacity={0.4} />
                        <XAxis dataKey="etapa" stroke="#94a3b8" fontSize={11} />
                        <YAxis stroke="#94a3b8" fontSize={11} tickFormatter={v => `${v}d`} />
                        <Tooltip 
                          contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '0.75rem', fontSize: '11px', fontFamily: 'monospace' }}
                          formatter={(val: any, name: any) => [`${val} ${t.days}`, name === 'Real' ? (currentLang === 'es' ? 'Lead Time Real' : 'Lead Time Real') : (currentLang === 'es' ? 'Meta SLA' : 'Meta SLA')]}
                          labelFormatter={label => `Etapa ${label}`}
                        />
                        <Legend wrapperStyle={{ fontSize: '11px', fontFamily: 'monospace' }} />
                        <Bar 
                          dataKey="Real" 
                          fill="#06b6d4" 
                          radius={[4, 4, 0, 0]} 
                          name={currentLang === "es" ? "Real" : "Real"} 
                          cursor="pointer"
                          onClick={(data: any) => handleStageFilter(data?.etapaNum)} 
                        >
                          {dynamicData.leadTimeEtapas.map((_, index) => {
                            const etapaNum = index + 1;
                            const isSelected = leadTimeEtapaSelecionada === etapaNum;
                            return (
                              <Cell 
                                key={`cell-real-${index}`} 
                                fill={isSelected ? '#38bdf8' : '#06b6d4'}
                                opacity={leadTimeEtapaSelecionada === null ? 1 : isSelected ? 1 : 0.4}
                                stroke={isSelected ? '#ffffff' : 'none'}
                                strokeWidth={isSelected ? 2.5 : 0}
                              />
                            );
                          })}
                        </Bar>
                        <Bar 
                          dataKey="Meta" 
                          fill="#f43f5e" 
                          radius={[4, 4, 0, 0]} 
                          name={currentLang === "es" ? "Meta" : "Meta"} 
                          cursor="pointer"
                          onClick={(data: any) => handleStageFilter(data?.etapaNum)} 
                        >
                          {dynamicData.leadTimeEtapas.map((_, index) => {
                            const etapaNum = index + 1;
                            const isSelected = leadTimeEtapaSelecionada === etapaNum;
                            return (
                              <Cell 
                                key={`cell-meta-${index}`} 
                                fill="#f43f5e"
                                opacity={leadTimeEtapaSelecionada === null ? 1 : isSelected ? 1 : 0.4}
                                stroke={isSelected ? '#ffffff' : 'none'}
                                strokeWidth={isSelected ? 2.5 : 0}
                              />
                            );
                          })}
                        </Bar>
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                {/* Gráfico 2: Evolução Temporal do Lead Time por Modal (Reativo à Etapa Selecionada) */}
                <div className="glass-panel rounded-xl p-5 border space-y-3" style={{background:'var(--bg-card-alt)', borderColor:'var(--border-base)'}}>
                  <div className="flex items-center justify-between">
                    <div>
                      <h4 className="text-xs font-mono font-bold uppercase text-slate-200 flex items-center gap-1.5">
                        <TrendingUp className="w-3.5 h-3.5 text-blue-400" /> 
                        {leadTimeEtapaSelecionada 
                          ? (currentLang === "es" ? `Tendencia Mensual: Etapa ${leadTimeEtapaSelecionada}` : `Tendência Mensal: Etapa ${leadTimeEtapaSelecionada}`)
                          : (currentLang === "es" ? "Tendencia Mensual por Modal" : "Tendência Mensal por Modal")}
                      </h4>
                      <p className="text-[11px] text-slate-400 truncate">
                        {leadTimeEtapaSelecionada 
                          ? (currentLang === "es" ? `Promedio de días en la Etapa ${leadTimeEtapaSelecionada}` : `Média de dias gastos exclusivamente na Etapa ${leadTimeEtapaSelecionada}`)
                          : t.clickMonthToFilter}
                      </p>
                    </div>
                  </div>

                  <div className="h-[220px] w-full cursor-pointer" title={t.clickMonthToFilter}>
                    <ResponsiveContainer width="100%" height="100%">
                      <LineChart 
                        data={stageAnalytics.leadTimeTendencia || []} 
                        margin={{ top: 10, right: 10, left: -20, bottom: 5 }}
                        onClick={(e: any) => {
                          const item = e?.activePayload?.[0]?.payload;
                          handleMonthFilter(item?.mesKey, item?.mes || e?.activeLabel);
                        }}
                      >
                        <CartesianGrid strokeDasharray="3 3" stroke="#334155" opacity={0.4} />
                        <XAxis dataKey="mes" stroke="#94a3b8" fontSize={11} />
                        <YAxis stroke="#94a3b8" fontSize={11} tickFormatter={v => `${v}d`} />
                        <Tooltip 
                          contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '0.75rem', fontSize: '11px', fontFamily: 'monospace' }}
                          formatter={(val: any) => [`${val} ${t.days}`]}
                        />
                        <Legend wrapperStyle={{ fontSize: '10px', fontFamily: 'monospace' }} />
                        <Line 
                          type="monotone" 
                          dataKey="maritimo" 
                          stroke="#06b6d4" 
                          strokeWidth={2} 
                          name={t.maritime} 
                          dot={false}
                          activeDot={{ cursor: 'pointer', onClick: (_, p: any) => handleMonthFilter(p?.payload?.mesKey, p?.payload?.mes) }} 
                        />
                        <Line 
                          type="monotone" 
                          dataKey="rodoviario" 
                          stroke="#f59e0b" 
                          strokeWidth={2} 
                          name={t.road} 
                          dot={false}
                          activeDot={{ cursor: 'pointer', onClick: (_, p: any) => handleMonthFilter(p?.payload?.mesKey, p?.payload?.mes) }} 
                        />
                        <Line 
                          type="monotone" 
                          dataKey="aereo" 
                          stroke="#818cf8" 
                          strokeWidth={2} 
                          name={t.air} 
                          dot={false}
                          activeDot={{ cursor: 'pointer', onClick: (_, p: any) => handleMonthFilter(p?.payload?.mesKey, p?.payload?.mes) }} 
                        />
                        <Line 
                          type="monotone" 
                          dataKey="geral" 
                          stroke="#10b981" 
                          strokeWidth={2.5} 
                          strokeDasharray="3 3" 
                          name={currentLang === "es" ? "Promedio General" : "Média Geral"} 
                          dot={false}
                          activeDot={{ cursor: 'pointer', onClick: (_, p: any) => handleMonthFilter(p?.payload?.mesKey, p?.payload?.mes) }} 
                        />
                      </LineChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                {/* Gráfico 3: Distribuição por Faixas de Lead Time (Reativo à Etapa Selecionada) */}
                <div className="glass-panel rounded-xl p-5 border space-y-3" style={{background:'var(--bg-card-alt)', borderColor:'var(--border-base)'}}>
                  <div className="flex items-center justify-between">
                    <div>
                      <h4 className="text-xs font-mono font-bold uppercase text-slate-200 flex items-center gap-1.5">
                        <Clock className="w-3.5 h-3.5 text-purple-400" /> 
                        {leadTimeEtapaSelecionada 
                          ? (currentLang === "es" ? `Rangos de Tiempo: Etapa ${leadTimeEtapaSelecionada}` : `Faixas de Tempo: Etapa ${leadTimeEtapaSelecionada}`)
                          : (currentLang === "es" ? "Rangos de Tiempo de Entrega" : "Faixas de Tempo de Entrega")}
                      </h4>
                      <p className="text-[11px] text-slate-400 truncate">
                        {leadTimeEtapaSelecionada 
                          ? (currentLang === "es" ? "Distribución de procesos en esta etapa" : "Distribuição de processos nesta etapa") 
                          : t.clickBandToFilter}
                      </p>
                    </div>
                  </div>

                  <div className="h-[220px] w-full cursor-pointer" title={t.clickBandToFilter}>
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart 
                        data={stageAnalytics.leadTimeFaixas || []} 
                        margin={{ top: 10, right: 10, left: -20, bottom: 5 }}
                        onClick={(entry: any) => {
                          const f = entry?.activePayload?.[0]?.payload?.faixa;
                          if (f) handleLeadTimeFaixaFilter(f);
                        }}
                      >
                        <CartesianGrid strokeDasharray="3 3" stroke="#334155" opacity={0.4} />
                        <XAxis dataKey="faixa" stroke="#94a3b8" fontSize={9} interval={0} tickFormatter={v => v.split(" ")[0] + " " + (v.split(" ")[1] || "")} />
                        <YAxis stroke="#94a3b8" fontSize={11} />
                        <Tooltip 
                          contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '0.75rem', fontSize: '11px', fontFamily: 'monospace' }}
                          formatter={(val: any, name: any, item: any) => [`${val} ${t.processes} (${item.payload.percentual}%)`, item.payload.faixa]}
                        />
                        <Bar 
                          dataKey="quantidade" 
                          radius={[4, 4, 0, 0]}
                          cursor="pointer"
                          onClick={(data: any) => handleLeadTimeFaixaFilter(data?.faixa)}
                        >
                          {(stageAnalytics.leadTimeFaixas || []).map((entry, index) => (
                            <Cell 
                              key={`cell-faixa-${index}`} 
                              fill={index === 0 ? '#10b981' : index === 1 ? '#06b6d4' : index === 2 ? '#f59e0b' : '#f43f5e'} 
                              stroke={leadTimeFaixaFiltro === entry.faixa ? '#ffffff' : 'none'}
                              strokeWidth={leadTimeFaixaFiltro === entry.faixa ? 2.5 : 0}
                              cursor="pointer"
                              onClick={() => handleLeadTimeFaixaFilter(entry.faixa)}
                            />
                          ))}
                        </Bar>
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </div>

              </div>

              {/* GRÁFICO COMPARATIVO POR FÁBRICA / PLANTA LACTALIS */}
              <div className="glass-panel rounded-xl p-5 border space-y-4" style={{background:'var(--bg-card-alt)', borderColor:'var(--border-base)'}}>
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div>
                    <h4 className="text-xs font-mono font-bold uppercase text-slate-200 flex items-center gap-1.5">
                      <Building2 className="w-3.5 h-3.5 text-purple-400" />
                      {leadTimeEtapaSelecionada 
                        ? (currentLang === "es" ? `Rendimiento por Fábrica en la Etapa ${leadTimeEtapaSelecionada}` : `Desempenho por Fábrica na Etapa ${leadTimeEtapaSelecionada}`) 
                        : (currentLang === "es" ? "Lead Time Promedio por Fábrica Exportadora Lactalis" : "Lead Time Médio por Fábrica Exportadora Lactalis")}
                    </h4>
                    <p className="text-[11px] text-slate-400">
                      {currentLang === "es" 
                        ? `Comparativo de tiempo promedio gastado por cada unidad fabril vs meta de SLA (${stageAnalytics.metaDias} días)`
                        : `Comparativo de tempo médio gasto por cada unidade fabril vs meta de SLA (${stageAnalytics.metaDias} dias)`}
                    </p>
                  </div>

                  <span className="text-xs font-mono text-purple-300 font-bold px-2.5 py-1 rounded-lg bg-purple-950/60 border border-purple-800 self-start sm:self-auto">
                    {stageAnalytics.leadTimePorPlanta.length} {currentLang === "es" ? "Plantas Evaluadas" : "Plantas Avaliadas"}
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                  {stageAnalytics.leadTimePorPlanta.map((pl) => {
                    const isSelected = plantaFiltro === pl.planta;
                    return (
                      <div
                        key={pl.planta}
                        onClick={() => handlePlantaFilter(pl.planta)}
                        className={`p-3 rounded-xl border transition-all cursor-pointer ${
                          isSelected 
                            ? 'bg-purple-950/90 border-purple-400 shadow-md ring-1 ring-purple-400' 
                            : 'bg-slate-900/70 border-slate-800 hover:bg-slate-800 hover:border-slate-700'
                        }`}
                        title={t.clickPlantToFilter}
                      >
                        <div className="flex items-center justify-between">
                          <span className="font-bold text-xs text-white truncate max-w-[70%]" title={pl.planta}>
                            {pl.planta}
                          </span>
                          <span className={`px-1.5 py-0.5 rounded text-[10px] font-mono font-bold ${
                            pl.status === "No Prazo" ? 'bg-emerald-950 text-emerald-300 border border-emerald-800' :
                            pl.status === "Alerta" ? 'bg-amber-950 text-amber-300 border border-amber-800' :
                            'bg-rose-950 text-rose-300 border border-rose-800'
                          }`}>
                            {pl.status === "No Prazo" ? t.onTime : t.delayed}
                          </span>
                        </div>

                        <div className="flex items-baseline justify-between mt-2 pt-2 border-t border-slate-800 text-xs font-mono">
                          <div>
                            <span className="text-lg font-black text-white">{pl.diasMedios}</span>
                            <span className="text-slate-400 ml-1">{t.days}</span>
                          </div>
                          <div className="text-[10px] text-slate-400 text-right">
                            <div>{t.target}: {pl.metaDias}d</div>
                            <div className="text-purple-300">{pl.embarques} emb.</div>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* TABELA INTERATIVA DE PROCESSOS POR ETAPA DE LEAD TIME COM PAGINAÇÃO COMPLETA */}
              <div className="rounded-2xl border overflow-hidden shadow-xl" style={{background:'var(--bg-card-alt)', borderColor:'var(--border-base)'}}>
                <div className="p-4 border-b flex flex-col sm:flex-row sm:items-center justify-between gap-3" style={{borderColor:'var(--border-base)'}}>
                  <div>
                    <h4 className="text-xs font-mono font-bold uppercase tracking-wider text-white flex items-center gap-2">
                      <Clock className="w-4 h-4 text-cyan-400" />
                      {leadTimeEtapaSelecionada 
                        ? `${currentLang === "es" ? "Procesos en la" : "Processos na"} ${dynamicData.leadTimeEtapas[leadTimeEtapaSelecionada - 1]?.etapa}`
                        : leadTimeFaixaFiltro
                        ? `${currentLang === "es" ? "Procesos en el Rango:" : "Processos na Faixa:"} ${leadTimeFaixaFiltro}`
                        : (currentLang === "es" ? "Detalle de Procesos y Tiempos por Etapa Logística" : "Detalhamento de Processos & Tempos por Etapa Logística")}
                    </h4>
                    <p className="text-[11px] text-slate-400 mt-0.5">
                      {t.showingLeadTimeProcesses
                        .replace('{0}', String(paginatedLeadTimeProcesses.length))
                        .replace('{1}', String(processosLeadTime.length))
                        .replace('{2}', String(leadTimePage))
                        .replace('{3}', String(totalLeadTimePages))}
                    </p>
                  </div>

                  <div className="flex items-center gap-2">
                    {leadTimeFaixaFiltro && (
                      <button
                        onClick={() => { setLeadTimeFaixaFiltro(null); setLeadTimePage(1); }}
                        className="text-xs font-mono text-purple-400 hover:text-purple-300 font-bold"
                      >
                        {currentLang === "es" ? `Limpiar Rango (${leadTimeFaixaFiltro})` : `Limpar Faixa (${leadTimeFaixaFiltro})`}
                      </button>
                    )}
                    {leadTimeEtapaSelecionada && (
                      <button
                        onClick={() => { setLeadTimeEtapaSelecionada(null); setLeadTimePage(1); }}
                        className="text-xs font-mono text-cyan-400 hover:text-cyan-300 font-bold"
                      >
                        {currentLang === "es" ? "Ver Todas las Etapas" : "Ver Todas as Etapas"}
                      </button>
                    )}
                  </div>
                </div>

                <div className="w-full">
                  <table className="w-full table-fixed text-left text-xs font-mono">
                    <thead>
                      <tr className="border-b text-slate-400 text-[10px] uppercase font-bold tracking-wider" style={{background:'var(--bg-card)', borderColor:'var(--border-base)'}}>
                        <th className="py-2.5 px-2.5 w-[22%]">{t.colBranchProcessPo}</th>
                        <th className="py-2.5 px-2 w-[20%]">{t.colPlantDest}</th>
                        <th className="py-2.5 px-2 w-[11%]">{t.colModal}</th>
                        <th className="py-2.5 px-2 w-[20%]">{currentLang === "es" ? "Producto / Peso" : "Produto / Peso"}</th>
                        <th className="py-2.5 px-2 w-[14%]">{currentLang === "es" ? "Hitos de la Etapa" : "Marcos da Etapa"}</th>
                        <th className="py-2.5 px-1.5 w-[8%]">{currentLang === "es" ? "Lead Time" : "Lead Time"}</th>
                        <th className="py-2.5 px-1.5 w-[5%] text-center">{t.colAction}</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y" style={{borderColor:'var(--border-subtle)'}}>
                      {paginatedLeadTimeProcesses.map(p => {
                        const stageData = getProcessStageData(p, leadTimeEtapaSelecionada || 1);
                        const isFzi = (p.filial === 'FZI' || p.referenciaLace.startsWith('FZI'));
                        return (
                          <tr 
                            key={p.id} 
                            onClick={() => setSelectedProcess(p)}
                            className="hover:bg-blue-950/30 cursor-pointer transition-colors"
                          >
                            <td className="py-2 px-2.5">
                              <div className="flex items-center gap-1.5 min-w-0">
                                <span className={`px-1.5 py-0.5 rounded text-[9px] font-bold border shrink-0 ${
                                  isFzi
                                    ? 'bg-amber-950/90 text-amber-300 border-amber-700/80' 
                                    : 'bg-cyan-950/90 text-cyan-300 border-cyan-700/80'
                                }`} title={`Filial: ${isFzi ? 'Foz do Iguaçu (FZI)' : 'Rio Grande (RGD)'}`}>
                                  {isFzi ? 'FZI' : 'RGD'}
                                </span>
                                <span className="font-bold text-blue-400 truncate text-xs" title={p.referenciaLace}>{p.referenciaLace}</span>
                              </div>
                              <span className="text-[10px] text-slate-400 block truncate pl-7" title={p.poCliente}>{p.poCliente}</span>
                            </td>
                            <td className="py-2 px-2">
                              <span className="text-white font-semibold block truncate" title={p.planta}>{p.planta.split(" - ")[1] || p.planta}</span>
                              <span className="text-[10px] text-slate-400 block truncate" title={`${p.paisDestino} • ${p.cliente}`}>{p.paisDestino} • {p.cliente}</span>
                            </td>
                            <td className="py-2 px-2">
                              <span className={`px-2 py-0.5 rounded text-[10px] font-bold border inline-block ${
                                p.modal === 'Marítimo' ? 'bg-cyan-950 text-cyan-300 border-cyan-800' :
                                p.modal === 'Rodoviário' ? 'bg-amber-950 text-amber-300 border-amber-800' :
                                'bg-indigo-950 text-indigo-300 border-indigo-800'
                              }`}>
                                {p.modal === 'Marítimo' ? t.maritime : p.modal === 'Rodoviário' ? t.road : t.air}
                              </span>
                            </td>
                            <td className="py-2 px-2">
                              <span className="text-slate-200 block truncate" title={p.produto}>{p.produto}</span>
                              <span className="text-[10px] text-purple-300 font-bold block truncate">{formatNumberBr(p.pesoLiquidoTon, 1)} t</span>
                            </td>
                            <td className="py-2 px-2">
                              <span className="text-slate-300 block text-[11px] truncate">
                                {formatDatePtBr(stageData.dataInicio)} → {formatDatePtBr(stageData.dataFim)}
                              </span>
                              <span className="text-[10px] text-slate-400 block truncate">{stageData.nome.split(". ")[1] || stageData.nome}</span>
                            </td>
                            <td className="py-2 px-1.5">
                              <span className={`font-bold block text-xs ${
                                stageData.status === 'No Prazo' ? 'text-emerald-400' : 'text-rose-400'
                              }`}>
                                {stageData.dias > 0 ? `${stageData.dias}d` : (currentLang === "es" ? "En curso" : "Em curso")}
                              </span>
                              <span className="text-[10px] text-slate-400 block">Meta: {stageData.metaDias}d</span>
                            </td>
                            <td className="py-2 px-1.5 text-center" onClick={e => { e.stopPropagation(); setSelectedProcess(p); }}>
                              <button className="px-2 py-1 rounded-lg bg-blue-600/20 hover:bg-blue-600 text-blue-300 hover:text-white text-[10px] font-bold transition-all" title={t.viewDetails}>
                                {currentLang === 'es' ? 'Ver' : 'Ver'}
                              </button>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>

                {/* PAGINAÇÃO INTERATIVA TAB LEAD TIME */}
                <PaginationControls
                  currentPage={leadTimePage}
                  totalPages={totalLeadTimePages}
                  totalItems={processosLeadTime.length}
                  itemsPerPage={leadTimeItemsPerPage}
                  onPageChange={setLeadTimePage}
                  onItemsPerPageChange={setLeadTimeItemsPerPage}
                  colorScheme="blue"
                  language={currentLang}
                />
              </div>

            </div>
          </div>
        )}

        {/* ============================================================ */}
        {/* ABA: DESPESAS OPERACIONAIS DOS EMBARQUES                     */}
        {/* ============================================================ */}
        {activeTab === "despesas" && (
          <div className="space-y-6 animate-fadeIn">
            <div className="glass-panel rounded-2xl p-6 shadow-xl space-y-6" style={{background:'var(--bg-card)', borderColor:'var(--border-base)'}}>
              
              {/* Header da Aba Despesas */}
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b" style={{borderColor:'var(--border-base)'}}>
                <div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-[10px] font-mono font-bold uppercase tracking-widest text-rose-400 bg-rose-950 px-2.5 py-0.5 rounded border border-rose-800/50">
                      {currentLang === "es" ? "Gestión Financiera de Embarques" : "Gestão Financeira & Auditoria FCOMEX"}
                    </span>
                    <span className="text-[10px] font-mono text-slate-400 uppercase">
                      {isCacUser ? "Lactalis CAC" : "Lactalis Exportação"}
                    </span>
                  </div>
                  <h3 className="text-xl font-black tracking-tight text-white mt-1 flex items-center gap-2">
                    <Receipt className="w-5 h-5 text-rose-400" />
                    {currentLang === "es" ? "Gastos Totales y Costos Operativos de los Embarques" : "Despesas Totais & Custos Operacionais dos Embarques"}
                  </h3>
                  <p className="text-xs text-slate-400 mt-0.5">
                    {currentLang === "es" 
                      ? "Consolidación de flete local, flete internacional, tasas portuarias y estadías/demurrage por proceso FCOMEX." 
                      : "Consolidação de frete local, frete internacional, taxas locais/portuárias e estadias/demurrage lançadas no FCOMEX."}
                  </p>
                </div>

                {/* Filtro de Modal das Despesas */}
                <div className="flex items-center gap-2">
                  <span className="text-[11px] font-mono text-slate-400 uppercase font-bold">{t.modal}:</span>
                  <div className="flex items-center bg-slate-900/90 rounded-xl p-1 border border-slate-800 text-xs font-mono">
                    {(["ALL", "Marítimo", "Rodoviário", "Aéreo"] as const).map(m => (
                      <button
                        key={m}
                        onClick={() => { setDespesasModalFiltro(m); setDespesasPage(1); }}
                        className={`px-3 py-1 rounded-lg font-bold transition-all ${
                          despesasModalFiltro === m 
                            ? 'bg-rose-600 text-white shadow' 
                            : 'text-slate-400 hover:text-white'
                        }`}
                      >
                        {m === "ALL" ? (currentLang === "es" ? "Todos" : "Todos") : m === "Marítimo" ? t.maritime : m === "Rodoviário" ? t.road : t.air}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* 6 CARDS KPI EXECUTIVOS DE DESPESAS */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
                {/* 1. Despesas Totais */}
                <div className="rounded-xl p-4 border relative overflow-hidden" style={{background:'var(--bg-card-alt)', borderColor:'rgba(244,63,94,0.3)'}}>
                  <span className="text-[10px] font-mono uppercase font-bold text-slate-400 block truncate">
                    {currentLang === "es" ? "Gastos Totales (R$)" : "Despesas Totais (R$)"}
                  </span>
                  <div className="text-xl font-black text-rose-300 font-mono mt-1">
                    R$ {formatNumberBr((dynamicData.despesasTotaisBrl || 0) / 1000, 1)}k
                  </div>
                  <span className="text-[10px] text-slate-400 truncate block mt-0.5">
                    {dynamicData.totalFobBrl && dynamicData.despesasTotaisBrl 
                      ? `${((dynamicData.despesasTotaisBrl / dynamicData.totalFobBrl) * 100).toFixed(2)}% do FOB` 
                      : "Todos os custos"}
                  </span>
                  <div className="absolute bottom-0 left-0 right-0 h-1 bg-rose-500" />
                </div>

                {/* 2. Despesas Pagas */}
                <div className="rounded-xl p-4 border relative overflow-hidden" style={{background:'var(--bg-card-alt)', borderColor:'rgba(16,185,129,0.3)'}}>
                  <span className="text-[10px] font-mono uppercase font-bold text-slate-400 block truncate">
                    {currentLang === "es" ? "Gastos Pagados" : "Despesas Pagas"}
                  </span>
                  <div className="text-xl font-black text-emerald-300 font-mono mt-1">
                    R$ {formatNumberBr((dynamicData.despesasPagasBrl || 0) / 1000, 1)}k
                  </div>
                  <span className="text-[10px] text-emerald-400 font-semibold truncate block mt-0.5">
                    ✓ Liquidadas no FComex
                  </span>
                  <div className="absolute bottom-0 left-0 right-0 h-1 bg-emerald-500" />
                </div>

                {/* 3. Despesas Pendentes */}
                <div className="rounded-xl p-4 border relative overflow-hidden" style={{background:'var(--bg-card-alt)', borderColor:'rgba(245,158,11,0.3)'}}>
                  <span className="text-[10px] font-mono uppercase font-bold text-slate-400 block truncate">
                    {currentLang === "es" ? "Gastos Pendientes" : "Despesas Pendentes"}
                  </span>
                  <div className="text-xl font-black text-amber-300 font-mono mt-1">
                    R$ {formatNumberBr((dynamicData.despesasPendentesBrl || 0) / 1000, 1)}k
                  </div>
                  <span className="text-[10px] text-slate-400 truncate block mt-0.5">
                    Aguardando liquidação
                  </span>
                  <div className="absolute bottom-0 left-0 right-0 h-1 bg-amber-500" />
                </div>

                {/* 4. Custo Médio por Embarque */}
                <div className="rounded-xl p-4 border relative overflow-hidden" style={{background:'var(--bg-card-alt)', borderColor:'rgba(59,130,246,0.3)'}}>
                  <span className="text-[10px] font-mono uppercase font-bold text-slate-400 block truncate">
                    {currentLang === "es" ? "Costo / Embarque" : "Custo Médio / Embarque"}
                  </span>
                  <div className="text-xl font-black text-blue-300 font-mono mt-1">
                    R$ {formatNumberBr((dynamicData.despesasTotaisBrl || 0) / (processosFiltrados.length || 1), 0)}
                  </div>
                  <span className="text-[10px] text-slate-400 truncate block mt-0.5">
                    {processosFiltrados.length} embarques base
                  </span>
                  <div className="absolute bottom-0 left-0 right-0 h-1 bg-blue-500" />
                </div>

                {/* 5. Custo por Tonelada */}
                <div className="rounded-xl p-4 border relative overflow-hidden" style={{background:'var(--bg-card-alt)', borderColor:'rgba(168,85,247,0.3)'}}>
                  <span className="text-[10px] font-mono uppercase font-bold text-slate-400 block truncate">
                    {currentLang === "es" ? "Costo / Tonelada" : "Custo / Tonelada"}
                  </span>
                  <div className="text-xl font-black text-purple-300 font-mono mt-1">
                    R$ {formatNumberBr((dynamicData.despesasTotaisBrl || 0) / (dynamicData.totalVolumeTon || 1), 1)}
                  </div>
                  <span className="text-[10px] text-slate-400 truncate block mt-0.5">
                    R$ por ton exportada
                  </span>
                  <div className="absolute bottom-0 left-0 right-0 h-1 bg-purple-500" />
                </div>

                {/* 6. Estadias & Demurrage */}
                <div className="rounded-xl p-4 border relative overflow-hidden" style={{background:'var(--bg-card-alt)', borderColor:'rgba(239,68,68,0.3)'}}>
                  <span className="text-[10px] font-mono uppercase font-bold text-slate-400 block truncate">
                    {currentLang === "es" ? "Estadías / Demurrage" : "Estadias & Demurrage"}
                  </span>
                  <div className="text-xl font-black text-rose-400 font-mono mt-1">
                    R$ {formatNumberBr((kpisDinamicos.estadiasTotalBrl || 0) / 1000, 1)}k
                  </div>
                  <span className="text-[10px] text-rose-400/90 font-bold truncate block mt-0.5">
                    Custos extras portuários
                  </span>
                  <div className="absolute bottom-0 left-0 right-0 h-1 bg-rose-600" />
                </div>
              </div>

              {/* GRÁFICOS: COMPOSIÇÃO DE CUSTOS & DISTRIBUIÇÃO POR MODAL */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                
                {/* Gráfico 1: Categorias de Despesas */}
                <div className="lg:col-span-2 rounded-2xl p-5 border space-y-3" style={{background:'var(--bg-card-alt)', borderColor:'var(--border-base)'}}>
                  <div className="flex items-center justify-between">
                    <div>
                      <h4 className="text-xs font-mono font-bold uppercase tracking-wider text-slate-200 flex items-center gap-2">
                        <BarChart3 className="w-4 h-4 text-rose-400" />
                        {currentLang === "es" ? "Composición de Gastos por Categoría Operativa (R$)" : "Composição de Despesas por Categoria Operacional (R$)"}
                      </h4>
                      <p className="text-[11px] text-slate-400">Total acumulado de despesas nos processos filtrados</p>
                    </div>
                  </div>

                  <div className="h-[240px] w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart
                        data={[
                          { categoria: t.internationalFreight, valor: dynamicData.freteInternacionalTotalBrl || 0, fill: "#06b6d4" },
                          { categoria: t.localFreight, valor: dynamicData.freteLocalTotalBrl || 0, fill: "#10b981" },
                          { categoria: t.portAndLocalFees, valor: dynamicData.taxasLocaisTotalBrl || 0, fill: "#f59e0b" },
                          { categoria: t.demurrageAndDetention, valor: dynamicData.estadiasDetentionTotalBrl || 0, fill: "#f43f5e" },
                        ]}
                        layout="vertical"
                        margin={{ top: 10, right: 30, left: 40, bottom: 5 }}
                      >
                        <CartesianGrid strokeDasharray="3 3" stroke="#334155" opacity={0.3} horizontal={false} />
                        <XAxis type="number" stroke="#94a3b8" fontSize={11} tickFormatter={(v) => `R$ ${(v/1000).toFixed(0)}k`} />
                        <YAxis type="category" dataKey="categoria" stroke="#94a3b8" fontSize={11} width={130} />
                        <Tooltip
                          contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '0.75rem', fontSize: '12px', fontFamily: 'monospace' }}
                          formatter={(v: any) => [`R$ ${Number(v).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}`, 'Valor']}
                        />
                        <Bar dataKey="valor" radius={[0, 8, 8, 0]}>
                          {[
                            { fill: "#06b6d4" },
                            { fill: "#10b981" },
                            { fill: "#f59e0b" },
                            { fill: "#f43f5e" }
                          ].map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={entry.fill} />
                          ))}
                        </Bar>
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                {/* Gráfico 2: Despesas por Modal */}
                <div className="rounded-2xl p-5 border space-y-3" style={{background:'var(--bg-card-alt)', borderColor:'var(--border-base)'}}>
                  <div>
                    <h4 className="text-xs font-mono font-bold uppercase tracking-wider text-slate-200 flex items-center gap-2">
                      <Ship className="w-4 h-4 text-cyan-400" />
                      {currentLang === "es" ? "Gastos por Modal" : "Despesas por Modal"}
                    </h4>
                    <p className="text-[11px] text-slate-400">Distribuição financeira por via de transporte</p>
                  </div>

                  <div className="h-[240px] w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={[
                            { name: t.maritime, value: dynamicData.despesasPorModal?.find(m => m.modal === 'Marítimo')?.totalBrl || 0, color: "#06b6d4" },
                            { name: t.road, value: dynamicData.despesasPorModal?.find(m => m.modal === 'Rodoviário')?.totalBrl || 0, color: "#10b981" },
                            { name: t.air, value: dynamicData.despesasPorModal?.find(m => m.modal === 'Aéreo')?.totalBrl || 0, color: "#f59e0b" },
                          ].filter(d => d.value > 0)}
                          dataKey="value"
                          nameKey="name"
                          cx="50%"
                          cy="50%"
                          outerRadius={75}
                          innerRadius={42}
                          paddingAngle={3}
                        >
                          {[
                            { color: "#06b6d4" },
                            { color: "#10b981" },
                            { color: "#f59e0b" }
                          ].map((entry, index) => (
                            <Cell key={`cell-modal-${index}`} fill={entry.color} />
                          ))}
                        </Pie>
                        <Tooltip
                          contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '0.75rem', fontSize: '12px', fontFamily: 'monospace' }}
                          formatter={(v: any) => [`R$ ${Number(v).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}`, 'Despesas']}
                        />
                        <Legend wrapperStyle={{ fontSize: '11px', fontFamily: 'monospace' }} />
                      </PieChart>
                    </ResponsiveContainer>
                  </div>
                </div>

              </div>

              {/* TABELA ANALÍTICA DE DESPESAS POR EMBARQUE E LANÇAMENTO INDIVIDUAL */}
              <div className="rounded-2xl border shadow-xl overflow-hidden mt-6" style={{background:'var(--bg-card)', borderColor:'var(--border-base)'}}>
                <div className="p-4 border-b flex flex-col xl:flex-row xl:items-center justify-between gap-4" style={{borderColor:'var(--border-base)'}}>
                  <div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <h3 className="text-sm font-mono font-bold uppercase tracking-wider text-white flex items-center gap-2">
                        <Receipt className="w-4 h-4 text-rose-400" />
                        {currentLang === "es" ? "Detalle Analítico de Gastos y Facturas" : "Relatório Analítico de Despesas & Status de Pagamento"}
                      </h3>
                      <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-rose-950 text-rose-300 border border-rose-800 font-bold">
                        {despesasViewMode === "processos" ? `${processosDespesas.length} embarques` : `${todosItensDespesas.length} despesas lançadas`}
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-400 mt-1">
                      {despesasViewMode === "processos" 
                        ? "Visão consolidada por embarque. Clique na seta ou em 'Ver Itens' para abrir cada despesa individual e verificar se está paga ou pendente."
                        : "Visão analítica lançamento a lançamento. Cada despesa é listada individualmente com seu valor, data e status (Pago ou Não Pago) com total consolidado no rodapé."}
                    </p>
                  </div>

                  {/* Controles de Visualização, Filtro de Pagamento e Totais Rápidos */}
                  <div className="flex items-center gap-3 flex-wrap">
                    {/* Toggle de Modo: Processos vs Itens Individuais */}
                    <div className="flex items-center bg-slate-900/90 rounded-xl p-1 border border-slate-800 text-xs font-mono">
                      <button
                        onClick={() => setDespesasViewMode("processos")}
                        className={`px-3 py-1.5 rounded-lg font-bold flex items-center gap-1.5 transition-all ${
                          despesasViewMode === "processos" 
                            ? "bg-rose-600 text-white shadow" 
                            : "text-slate-400 hover:text-white"
                        }`}
                        title="Ver agrupado por Processo / Embarque"
                      >
                        <Layers className="w-3.5 h-3.5" />
                        <span>Por Embarque</span>
                      </button>
                      <button
                        onClick={() => setDespesasViewMode("itens")}
                        className={`px-3 py-1.5 rounded-lg font-bold flex items-center gap-1.5 transition-all ${
                          despesasViewMode === "itens" 
                            ? "bg-rose-600 text-white shadow" 
                            : "text-slate-400 hover:text-white"
                        }`}
                        title="Ver cada despesa individual lançada"
                      >
                        <Receipt className="w-3.5 h-3.5" />
                        <span>Cada Despesa ({todosItensDespesas.length})</span>
                      </button>
                    </div>

                    {/* Filtro Rápido de Status de Pagamento */}
                    <div className="flex items-center bg-slate-900/90 rounded-xl p-1 border border-slate-800 text-xs font-mono">
                      <span className="text-[10px] text-slate-500 uppercase px-2 font-bold flex items-center gap-1">
                        <Filter className="w-3 h-3" /> Status:
                      </span>
                      {(["ALL", "PAGO", "PENDENTE"] as const).map(st => (
                        <button
                          key={st}
                          onClick={() => { setDespesasStatusFiltro(st); setDespesasPage(1); setDespesasItensPage(1); }}
                          className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition-all ${
                            despesasStatusFiltro === st
                              ? st === "PAGO"
                                ? "bg-emerald-600 text-white shadow"
                                : st === "PENDENTE"
                                ? "bg-amber-600 text-white shadow"
                                : "bg-slate-700 text-white shadow"
                              : "text-slate-400 hover:text-white"
                          }`}
                        >
                          {st === "ALL" ? "Todos" : st === "PAGO" ? "✓ Pagos" : "⏳ Pendentes"}
                        </button>
                      ))}
                    </div>

                    {/* Badge com Totais Consolidados */}
                    <div className="flex items-center gap-2 bg-slate-900/90 px-3 py-1.5 rounded-xl border border-slate-800 text-xs font-mono">
                      <div>
                        <span className="text-[9px] uppercase text-slate-400 block font-bold">Total Despesas:</span>
                        <strong className="text-rose-300 text-xs">R$ {formatNumberBr(dynamicData.despesasTotaisBrl || 0, 2)}</strong>
                      </div>
                      <div className="border-l border-slate-800 pl-2">
                        <span className="text-[9px] uppercase text-emerald-400 block font-bold">Total Pago:</span>
                        <strong className="text-emerald-400 text-xs">R$ {formatNumberBr(dynamicData.despesasPagasBrl || 0, 2)}</strong>
                      </div>
                      <div className="border-l border-slate-800 pl-2">
                        <span className="text-[9px] uppercase text-amber-400 block font-bold">Pendente:</span>
                        <strong className="text-amber-300 text-xs">R$ {formatNumberBr(dynamicData.despesasPendentesBrl || 0, 2)}</strong>
                      </div>
                    </div>
                  </div>
                </div>

                {/* VISÃO 1: POR EMBARQUE COM EXPANSÃO INLINE DOS ITENS */}
                {despesasViewMode === "processos" && (
                  <div className="w-full overflow-x-auto">
                    <table className="w-full text-left text-xs font-mono whitespace-nowrap">
                      <thead>
                        <tr className="border-b text-slate-400 text-[10px] uppercase font-bold tracking-wider" style={{background:'var(--bg-card-alt)', borderColor:'var(--border-base)'}}>
                          <th className="py-2.5 px-2 text-center w-8">#</th>
                          <th className="py-2.5 px-3">{t.colBranchProcessPo}</th>
                          <th className="py-2.5 px-3">{t.colPlantDest}</th>
                          <th className="py-2.5 px-2">{t.colModal}</th>
                          <th className="py-2.5 px-3">{t.colProductVolume}</th>
                          <th className="py-2.5 px-3 text-right">Despesas Totais</th>
                          <th className="py-2.5 px-3 text-right">{t.internationalFreight}</th>
                          <th className="py-2.5 px-3 text-right">{t.localFreight}</th>
                          <th className="py-2.5 px-3 text-right">{t.portAndLocalFees}</th>
                          <th className="py-2.5 px-3 text-right">{t.demurrageAndDetention}</th>
                          <th className="py-2.5 px-2 text-center">Status Pagamento</th>
                          <th className="py-2.5 px-3 text-center">{t.colAction}</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y" style={{borderColor:'var(--border-subtle)'}}>
                        {paginatedDespesasProcesses.map(p => {
                          const isFzi = (p.filial === 'FZI' || p.referenciaLace.startsWith('FZI'));
                          const isExpanded = expandedProcessId === p.id;
                          const totalDsp = p.despesasOperacionaisBrl || 0;
                          const pagoDsp = p.despesasPagasBrl || 0;
                          const pendenteDsp = Math.max(0, totalDsp - pagoDsp);
                          const isTotalmentePago = totalDsp > 0 && pagoDsp >= totalDsp;
                          const isParcial = totalDsp > 0 && pagoDsp > 0 && pagoDsp < totalDsp;

                          return (
                            <React.Fragment key={p.id}>
                              <tr 
                                className={`transition-colors cursor-pointer ${isExpanded ? 'bg-rose-950/30' : 'hover:bg-rose-950/15'}`}
                                onClick={() => setExpandedProcessId(isExpanded ? null : p.id)}
                              >
                                <td className="py-2.5 px-2 text-center" onClick={(e) => { e.stopPropagation(); setExpandedProcessId(isExpanded ? null : p.id); }}>
                                  <button className="p-1 rounded hover:bg-slate-800 text-slate-400 hover:text-white transition-all">
                                    {isExpanded ? <ChevronUp className="w-4 h-4 text-rose-400" /> : <ChevronDown className="w-4 h-4" />}
                                  </button>
                                </td>
                                <td className="py-2.5 px-3">
                                  <div className="flex items-center gap-1.5 min-w-0">
                                    <span className={`px-1.5 py-0.5 rounded text-[9px] font-bold border shrink-0 ${
                                      isFzi ? 'bg-amber-950/90 text-amber-300 border-amber-700/80' : 'bg-cyan-950/90 text-cyan-300 border-cyan-700/80'
                                    }`}>
                                      {isFzi ? 'FZI' : 'RGD'}
                                    </span>
                                    <span className="font-bold text-blue-400 truncate text-xs">{p.referenciaLace}</span>
                                  </div>
                                  <span className="text-[10px] text-slate-400 block truncate pl-7">{p.poCliente}</span>
                                </td>
                                <td className="py-2.5 px-3">
                                  <span className="text-slate-200 font-semibold block truncate" title={p.planta}>{p.planta.split(" - ")[1] || p.planta}</span>
                                  <span className="text-[10px] text-slate-400 block truncate">{p.paisDestino} • {p.cliente}</span>
                                </td>
                                <td className="py-2.5 px-2">
                                  <span className={`px-1.5 py-0.5 rounded text-[10px] font-bold border inline-block ${
                                    p.modal === 'Marítimo' ? 'bg-cyan-950 text-cyan-300 border-cyan-800' :
                                    p.modal === 'Rodoviário' ? 'bg-amber-950 text-amber-300 border-amber-800' :
                                    'bg-indigo-950 text-indigo-300 border-indigo-800'
                                  }`}>
                                    {p.modal === 'Marítimo' ? t.maritime : p.modal === 'Rodoviário' ? t.road : t.air}
                                  </span>
                                </td>
                                <td className="py-2.5 px-3">
                                  <span className="text-slate-200 block truncate">{p.produto}</span>
                                  <span className="text-[10px] text-purple-300 font-bold block">{formatNumberBr(p.pesoLiquidoTon, 1)} t ({formatCurrencyUsd(p.valorFobUsd)})</span>
                                </td>
                                <td className="py-2.5 px-3 text-right">
                                  <span className="text-rose-300 font-black text-xs block">
                                    R$ {formatNumberBr(totalDsp, 2)}
                                  </span>
                                </td>
                                <td className="py-2.5 px-3 text-right text-slate-300">
                                  {(p.freteInternacionalBrl || 0) > 0 ? `R$ ${formatNumberBr(p.freteInternacionalBrl || 0, 2)}` : "-"}
                                </td>
                                <td className="py-2.5 px-3 text-right text-slate-300">
                                  {(p.freteLocalBrl || 0) > 0 ? `R$ ${formatNumberBr(p.freteLocalBrl || 0, 2)}` : "-"}
                                </td>
                                <td className="py-2.5 px-3 text-right text-slate-300">
                                  {(p.taxasLocaisBrl || 0) > 0 ? `R$ ${formatNumberBr(p.taxasLocaisBrl || 0, 2)}` : "-"}
                                </td>
                                <td className="py-2.5 px-3 text-right">
                                  {(p.estadiasDetentionBrl || 0) > 0 ? (
                                    <span className="text-rose-400 font-bold">R$ {formatNumberBr(p.estadiasDetentionBrl || 0, 2)}</span>
                                  ) : "-"}
                                </td>
                                <td className="py-2.5 px-2 text-center">
                                  {totalDsp === 0 ? (
                                    <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-slate-900 text-slate-400 border border-slate-700">
                                      Sem Despesas
                                    </span>
                                  ) : isTotalmentePago ? (
                                    <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-950 text-emerald-300 border border-emerald-700 inline-flex items-center gap-1">
                                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                                      PAGO
                                    </span>
                                  ) : isParcial ? (
                                    <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-blue-950 text-blue-300 border border-blue-700 inline-flex items-center gap-1" title={`Pago: R$ ${formatNumberBr(pagoDsp, 2)} | Pendente: R$ ${formatNumberBr(pendenteDsp, 2)}`}>
                                      <span className="w-1.5 h-1.5 rounded-full bg-amber-400" />
                                      PARCIAL
                                    </span>
                                  ) : (
                                    <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-amber-950 text-amber-300 border border-amber-700 inline-flex items-center gap-1">
                                      <span className="w-1.5 h-1.5 rounded-full bg-amber-400" />
                                      NÃO PAGO
                                    </span>
                                  )}
                                </td>
                                <td className="py-2.5 px-3 text-center flex items-center justify-center gap-1.5" onClick={e => e.stopPropagation()}>
                                  <button 
                                    onClick={() => setExpandedProcessId(isExpanded ? null : p.id)}
                                    className={`px-2 py-1 rounded-lg text-[10px] font-bold transition-all flex items-center gap-1 ${
                                      isExpanded 
                                        ? "bg-rose-600 text-white" 
                                        : "bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white"
                                    }`}
                                    title="Expandir despesas detalhadas deste processo"
                                  >
                                    <Receipt className="w-3 h-3" />
                                    <span>{isExpanded ? "Ocultar" : `Itens (${p.despesasItens?.length || 1})`}</span>
                                  </button>
                                  <button 
                                    onClick={() => { setModalInitialTab("despesas"); setSelectedProcess(p); }}
                                    className="px-2 py-1 rounded-lg bg-blue-600/20 hover:bg-blue-600 text-blue-300 hover:text-white text-[10px] font-bold transition-all flex items-center gap-1"
                                    title="Abrir ficha completa no FComex"
                                  >
                                    <span>FCOMEX</span>
                                  </button>
                                </td>
                              </tr>

                              {/* LINHA EXPANSÍVEL: CADA DESPESA DO EMBARQUE E O TOTAL */}
                              {isExpanded && (
                                <tr className="bg-slate-950/90 border-b border-rose-950">
                                  <td colSpan={12} className="p-4">
                                    <div className="rounded-xl border border-rose-900/50 bg-slate-900/90 p-4 shadow-xl space-y-3">
                                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-2 border-b border-slate-800">
                                        <div className="flex items-center gap-2">
                                          <Receipt className="w-4 h-4 text-rose-400" />
                                          <span className="text-xs font-mono font-bold uppercase tracking-wider text-white">
                                            Lançamentos Detalhados: {p.referenciaLace} ({p.poCliente})
                                          </span>
                                        </div>
                                        <span className="text-[11px] font-mono text-slate-400">
                                          {p.planta} • Destino: <strong className="text-white">{p.paisDestino}</strong>
                                        </span>
                                      </div>

                                      {/* Tabela de Itens Individuais do Processo */}
                                      <div className="overflow-x-auto">
                                        <table className="w-full text-left text-xs font-mono whitespace-nowrap">
                                          <thead>
                                            <tr className="border-b border-slate-800 bg-slate-950 text-slate-400 text-[10px] uppercase font-bold">
                                              <th className="py-2 px-3">Código</th>
                                              <th className="py-2 px-3">Despesa (Descrição)</th>
                                              <th className="py-2 px-3">Responsabilidade</th>
                                              <th className="py-2 px-3">Data Pagamento</th>
                                              <th className="py-2 px-3 text-right">Valor R$</th>
                                              <th className="py-2 px-3 text-right">Valor Líquido</th>
                                              <th className="py-2 px-3 text-center">Status / Situação</th>
                                            </tr>
                                          </thead>
                                          <tbody className="divide-y divide-slate-800/60">
                                            {p.despesasItens && p.despesasItens.length > 0 ? (
                                              p.despesasItens.map((it, idx) => {
                                                const itSit = String(it.situacao || "").toLowerCase();
                                                const itCancel = itSit.includes("cancel");
                                                const itPago = itSit === "pago" || itSit.includes("liquid");
                                                return (
                                                  <tr key={it.id || idx} className="hover:bg-slate-800/40 transition-colors">
                                                    <td className="py-2 px-3 text-slate-400 font-bold">{it.codigo || `DE0${400 + idx}`}</td>
                                                    <td className="py-2 px-3 text-white font-semibold max-w-xs truncate" title={it.despesa}>
                                                      {it.despesa}
                                                    </td>
                                                    <td className="py-2 px-3">
                                                      <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-slate-950 text-slate-300 border border-slate-700">
                                                        {it.responsabilidade || "Comissária"}
                                                      </span>
                                                    </td>
                                                    <td className="py-2 px-3 text-slate-400 text-[11px]">{it.dataPagamento || p.dataDesembaraco || "-"}</td>
                                                    <td className="py-2 px-3 text-right font-bold text-slate-200">
                                                      R$ {formatNumberBr(it.valorRs || 0, 2)}
                                                    </td>
                                                    <td className="py-2 px-3 text-right font-black text-emerald-400">
                                                      R$ {formatNumberBr(it.valorLiquido || it.valorRs || 0, 2)}
                                                    </td>
                                                    <td className="py-2 px-3 text-center">
                                                      <span className={`px-2.5 py-0.5 rounded text-[10px] font-bold border inline-flex items-center gap-1 ${
                                                        itPago 
                                                          ? "bg-emerald-950 text-emerald-300 border-emerald-700" 
                                                          : "bg-amber-950 text-amber-300 border-amber-700"
                                                      }`}>
                                                        <span className={`w-1.5 h-1.5 rounded-full ${itPago ? 'bg-emerald-400' : 'bg-amber-400'}`} />
                                                        {itCancel ? "CANCELADO (não soma)" : itPago ? "PAGO" : "NÃO PAGO / PENDENTE"}
                                                      </span>
                                                    </td>
                                                  </tr>
                                                );
                                              })
                                            ) : (
                                              <tr>
                                                <td colSpan={7} className="py-3 px-3 text-center text-slate-400">
                                                  Despesas consolidadas do processo: R$ {formatNumberBr(totalDsp, 2)}
                                                </td>
                                              </tr>
                                            )}
                                          </tbody>
                                          {/* Totalizador Consolidado do Processo */}
                                          <tfoot className="border-t-2 border-slate-700 bg-slate-950/90 font-bold">
                                            <tr>
                                              <td colSpan={4} className="py-2.5 px-3 text-right uppercase tracking-wider text-slate-300 text-[11px]">
                                                TOTAL DO PROCESSO:
                                              </td>
                                              <td className="py-2.5 px-3 text-right text-xs font-black text-rose-300">
                                                R$ {formatNumberBr(totalDsp, 2)}
                                              </td>
                                              <td className="py-2.5 px-3 text-right text-xs font-black text-emerald-400">
                                                R$ {formatNumberBr(pagoDsp, 2)}
                                              </td>
                                              <td className="py-2.5 px-3 text-center">
                                                <span className={`px-2.5 py-1 rounded text-[10px] font-bold border inline-flex items-center gap-1 ${
                                                  isTotalmentePago 
                                                    ? "bg-emerald-950 text-emerald-300 border-emerald-700" 
                                                    : "bg-amber-950 text-amber-300 border-amber-700"
                                                }`}>
                                                  {isTotalmentePago ? "TOTALMENTE PAGO" : `PENDENTE: R$ ${formatNumberBr(pendenteDsp, 2)}`}
                                                </span>
                                              </td>
                                            </tr>
                                          </tfoot>
                                        </table>
                                      </div>
                                    </div>
                                  </td>
                                </tr>
                              )}
                            </React.Fragment>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                )}

                {/* VISÃO 2: TODOS OS LANÇAMENTOS INDIVIDUAIS (LINHA A LINHA COM CADA DESPESA E TOTAL GERAL) */}
                {despesasViewMode === "itens" && (
                  <div className="w-full overflow-x-auto">
                    <table className="w-full text-left text-xs font-mono whitespace-nowrap">
                      <thead>
                        <tr className="border-b text-slate-400 text-[10px] uppercase font-bold tracking-wider" style={{background:'var(--bg-card-alt)', borderColor:'var(--border-base)'}}>
                          <th className="py-2.5 px-3">Processo / Ref. LACE</th>
                          <th className="py-2.5 px-3">PO Cliente</th>
                          <th className="py-2.5 px-3">Cliente / Destino</th>
                          <th className="py-2.5 px-2">Modal</th>
                          <th className="py-2.5 px-3">Código</th>
                          <th className="py-2.5 px-3">Despesa (Lançamento)</th>
                          <th className="py-2.5 px-3">Responsabilidade</th>
                          <th className="py-2.5 px-3">Data Pagamento</th>
                          <th className="py-2.5 px-3 text-right">Valor R$</th>
                          <th className="py-2.5 px-3 text-right">Valor Líquido</th>
                          <th className="py-2.5 px-3 text-center">Situação (Pago ou Não)</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y" style={{borderColor:'var(--border-subtle)'}}>
                        {paginatedItensDespesas.map((item, idx) => {
                          const isFzi = (item.filial === 'FZI' || item.processoRef.startsWith('FZI'));
                          return (
                            <tr key={`${item.id}-${idx}`} className="hover:bg-rose-950/20 transition-colors">
                              <td className="py-2.5 px-3">
                                <div className="flex items-center gap-1.5">
                                  <span className={`px-1.5 py-0.5 rounded text-[9px] font-bold border shrink-0 ${
                                    isFzi ? 'bg-amber-950/90 text-amber-300 border-amber-700/80' : 'bg-cyan-950/90 text-cyan-300 border-cyan-700/80'
                                  }`}>
                                    {isFzi ? 'FZI' : 'RGD'}
                                  </span>
                                  <span className="font-bold text-blue-400">{item.processoRef}</span>
                                </div>
                              </td>
                              <td className="py-2.5 px-3 text-slate-300">{item.poCliente}</td>
                              <td className="py-2.5 px-3">
                                <span className="text-white font-semibold block">{item.paisDestino}</span>
                                <span className="text-[10px] text-slate-400 block truncate">{item.cliente}</span>
                              </td>
                              <td className="py-2.5 px-2">
                                <span className={`px-1.5 py-0.5 rounded text-[10px] font-bold border inline-block ${
                                  item.modal === 'Marítimo' ? 'bg-cyan-950 text-cyan-300 border-cyan-800' :
                                  item.modal === 'Rodoviário' ? 'bg-amber-950 text-amber-300 border-amber-800' :
                                  'bg-indigo-950 text-indigo-300 border-indigo-800'
                                }`}>
                                  {item.modal === 'Marítimo' ? t.maritime : item.modal === 'Rodoviário' ? t.road : t.air}
                                </span>
                              </td>
                              <td className="py-2.5 px-3 text-slate-400 font-bold">{item.codigo}</td>
                              <td className="py-2.5 px-3 font-semibold text-white max-w-xs truncate" title={item.despesa}>
                                {item.despesa}
                              </td>
                              <td className="py-2.5 px-3">
                                <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-slate-900 text-slate-300 border border-slate-700">
                                  {item.responsabilidade}
                                </span>
                              </td>
                              <td className="py-2.5 px-3 text-slate-400 text-[11px]">{item.dataPagamento || "-"}</td>
                              <td className="py-2.5 px-3 text-right font-bold text-slate-200">
                                R$ {formatNumberBr(item.valorRs || 0, 2)}
                              </td>
                              <td className="py-2.5 px-3 text-right font-black text-emerald-400">
                                R$ {formatNumberBr(item.valorLiquido || item.valorRs || 0, 2)}
                              </td>
                              <td className="py-2.5 px-3 text-center">
                                <span className={`px-2.5 py-0.5 rounded text-[10px] font-bold border inline-flex items-center gap-1.5 ${
                                  item.isPago 
                                    ? "bg-emerald-950 text-emerald-300 border-emerald-700" 
                                    : "bg-amber-950 text-amber-300 border-amber-700"
                                }`}>
                                  <span className={`w-1.5 h-1.5 rounded-full ${item.isPago ? 'bg-emerald-400' : 'bg-amber-400'}`} />
                                  {/cancel/i.test(item.situacao) ? "CANCELADO (não soma)" : item.isPago ? "PAGO" : "NÃO PAGO / PENDENTE"}
                                </span>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                      {/* TFOOT COM O TOTAL GERAL DE TODAS AS DESPESAS */}
                      <tfoot className="border-t-2 border-slate-700 bg-slate-900/95 font-bold">
                        <tr>
                          <td colSpan={8} className="py-3 px-3 text-right uppercase tracking-wider text-slate-200 font-black">
                            TOTAL GERAL ({todosItensDespesas.length} DESPESAS LANÇADAS):
                          </td>
                          <td className="py-3 px-3 text-right text-sm font-black text-rose-300">
                            R$ {formatNumberBr(totalValorItensDespesas, 2)}
                          </td>
                          <td className="py-3 px-3 text-right text-sm font-black text-emerald-400">
                            R$ {formatNumberBr(totalPagoItensDespesas, 2)}
                          </td>
                          <td className="py-3 px-3 text-center">
                            <span className="px-2.5 py-1 rounded text-[10px] font-bold bg-rose-950 text-rose-300 border border-rose-800">
                              PENDENTE: R$ {formatNumberBr(totalPendenteItensDespesas, 2)}
                            </span>
                          </td>
                        </tr>
                      </tfoot>
                    </table>
                  </div>
                )}

                {/* PAGINAÇÃO INTERATIVA TAB DESPESAS */}
                {despesasViewMode === "processos" ? (
                  <PaginationControls
                    currentPage={despesasPage}
                    totalPages={totalDespesasPages}
                    totalItems={processosDespesas.length}
                    itemsPerPage={despesasItemsPerPage}
                    onPageChange={setDespesasPage}
                    onItemsPerPageChange={setDespesasItemsPerPage}
                    colorScheme="rose"
                    language={currentLang}
                  />
                ) : (
                  <PaginationControls
                    currentPage={despesasItensPage}
                    totalPages={totalDespesasItensPages}
                    totalItems={todosItensDespesas.length}
                    itemsPerPage={despesasItensItemsPerPage}
                    onPageChange={setDespesasItensPage}
                    onItemsPerPageChange={setDespesasItensItemsPerPage}
                    colorScheme="rose"
                    language={currentLang}
                  />
                )}
              </div>

            </div>
          </div>
        )}

        {/* ============================================================ */}
        {/* ABA 3: AGING DE DOCUMENTOS PENDENTES                         */}
        {/* ============================================================ */}
        {activeTab === "documentos" && (
          <div className="space-y-6 animate-fadeIn">
            <div className="glass-panel rounded-2xl p-6 shadow-xl space-y-6" style={{background:'var(--bg-card)', borderColor:'var(--border-base)'}}>
              <div>
                <span className="text-[10px] font-mono font-bold uppercase tracking-widest text-amber-400 bg-amber-950 px-2.5 py-0.5 rounded border border-amber-800/50">
                  Controle Documental & SLA
                </span>
                <h3 className="text-xl font-black tracking-tight text-white mt-1 flex items-center gap-2">
                  <FileText className="w-5 h-5 text-amber-400" /> Aging de Documentos de Transporte (BL / AWB / CRT)
                </h3>
                <p className="text-xs text-slate-400 mt-0.5">
                  Clique nas faixas de aging para filtrar a lista de processos correspondentes e abrir os detalhes do despacho.
                </p>
              </div>

              {/* Cards de Faixas de Aging */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {dynamicData.docAging.map(aging => {
                  const isSelected = docAgingFiltro === aging.faixa;
                  return (
                    <div 
                      key={aging.faixa} 
                      onClick={() => {
                        setDocAgingFiltro(prev => prev === aging.faixa ? null : aging.faixa);
                        setDocsPage(1);
                      }}
                      className={`rounded-xl p-4 border space-y-2 cursor-pointer transition-all ${
                        isSelected 
                          ? 'bg-amber-950/60 border-amber-400 ring-1 ring-amber-400' 
                          : 'bg-slate-950/80 border-slate-800 hover:border-amber-500/50'
                      }`}
                    >
                      <span className="text-[10px] font-mono uppercase font-bold text-slate-400">Faixa de Aging</span>
                      <div className="flex items-baseline justify-between">
                        <span className="text-2xl font-black font-mono text-white">{aging.faixa}</span>
                        <span className={`px-2 py-0.5 rounded text-xs font-mono font-bold ${
                          aging.faixa === '0-3 dias' ? 'bg-emerald-950 text-emerald-300' :
                          aging.faixa === '4-7 dias' ? 'bg-blue-950 text-blue-300' :
                          aging.faixa === '8-15 dias' ? 'bg-amber-950 text-amber-300' :
                          'bg-rose-950 text-rose-300'
                        }`}>
                          {aging.quantidade} docs
                        </span>
                      </div>
                      <div className="w-full bg-slate-800 rounded-full h-2 overflow-hidden">
                        <div 
                          className={`h-full rounded-full ${
                            aging.faixa === '0-3 dias' ? 'bg-emerald-400' :
                            aging.faixa === '4-7 dias' ? 'bg-blue-400' :
                            aging.faixa === '8-15 dias' ? 'bg-amber-400' :
                            'bg-rose-500'
                          }`} 
                          style={{ width: `${aging.percentual}%` }} 
                        />
                      </div>
                      <span className="text-[10px] text-slate-400 font-mono">{aging.percentual}% do total</span>
                    </div>
                  );
                })}
              </div>

              {/* GRID DE NOVOS GRÁFICOS DA ABA DOCUMENTOS */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 pt-2">
                
                {/* Gráfico 1: Distribuição de Status de Documentos (Donut Chart Interativo) */}
                <div className="glass-panel rounded-xl p-5 border space-y-3" style={{background:'var(--bg-card-alt)', borderColor:'var(--border-base)'}}>
                  <div>
                    <h4 className="text-xs font-mono font-bold uppercase text-slate-200 flex items-center gap-1.5">
                      <PieChart className="w-3.5 h-3.5 text-indigo-400" /> Distribuição por Status
                    </h4>
                    <p className="text-[11px] text-slate-400">Clique na fatia ou nos chips para filtrar</p>
                  </div>

                  <div className="h-[200px] w-full cursor-pointer">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={dynamicData.extendedAnalytics?.docsPorStatus || []}
                          cx="50%"
                          cy="50%"
                          innerRadius={50}
                          outerRadius={75}
                          paddingAngle={4}
                          dataKey="quantidade"
                          cursor="pointer"
                          onClick={(entry: any) => {
                            if (entry && (entry.status || entry.name)) {
                              handleDocAgingFilter(entry.status || entry.name);
                            }
                          }}
                        >
                          {(dynamicData.extendedAnalytics?.docsPorStatus || []).map((entry, index) => (
                            <Cell 
                              key={`cell-doc-status-${index}`} 
                              fill={entry.color} 
                              stroke={docAgingFiltro === entry.status ? '#ffffff' : 'none'}
                              strokeWidth={docAgingFiltro === entry.status ? 3 : 0}
                              cursor="pointer"
                              onClick={() => handleDocAgingFilter(entry.status)}
                            />
                          ))}
                        </Pie>
                        <Tooltip 
                          contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '0.75rem', fontSize: '11px', fontFamily: 'monospace' }}
                          formatter={(val: any, name: any, item: any) => [`${val} docs (${item.payload.percentual}%) - Clique p/ filtrar`, item.payload.status]}
                        />
                      </PieChart>
                    </ResponsiveContainer>
                  </div>

                  <div className="grid grid-cols-2 gap-2 pt-1 border-t border-slate-800 text-[10px] font-mono">
                    {(dynamicData.extendedAnalytics?.docsPorStatus || []).map(st => {
                      const isSelected = docAgingFiltro === st.status;
                      return (
                        <div 
                          key={st.status} 
                          onClick={() => handleDocAgingFilter(st.status)}
                          className={`flex items-center justify-between p-1.5 rounded cursor-pointer transition-all ${
                            isSelected 
                              ? 'bg-indigo-950 border border-indigo-400 ring-1 ring-indigo-400' 
                              : 'bg-slate-900/60 border border-slate-800/80 hover:bg-slate-800'
                          }`}
                          title="Clique para filtrar por este status"
                        >
                          <span className="flex items-center gap-1 text-slate-300">
                            <span className="w-2 h-2 rounded-full" style={{ backgroundColor: st.color }}></span>
                            {st.status}
                          </span>
                          <span className="font-bold text-white">{st.quantidade} ({st.percentual}%)</span>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Gráfico 2: Aging por Tipo de Documento (BL vs CRT vs AWB Empilhado Interativo) */}
                <div className="glass-panel rounded-xl p-5 border space-y-3" style={{background:'var(--bg-card-alt)', borderColor:'var(--border-base)'}}>
                  <div>
                    <h4 className="text-xs font-mono font-bold uppercase text-slate-200 flex items-center gap-1.5">
                      <BarChart3 className="w-3.5 h-3.5 text-amber-400" /> Aging por Tipo de Documento
                    </h4>
                    <p className="text-[11px] text-slate-400">Clique na coluna para filtrar pela faixa de retenção</p>
                  </div>

                  <div className="h-[220px] w-full cursor-pointer" title="Clique para filtrar por esta faixa">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart 
                        data={dynamicData.extendedAnalytics?.docAgingPorTipo || []} 
                        margin={{ top: 10, right: 10, left: -20, bottom: 5 }}
                        onClick={(entry: any) => {
                          const f = entry?.activePayload?.[0]?.payload?.faixa;
                          if (f) handleDocAgingFilter(f);
                        }}
                      >
                        <CartesianGrid strokeDasharray="3 3" stroke="#334155" opacity={0.4} />
                        <XAxis dataKey="faixa" stroke="#94a3b8" fontSize={10} />
                        <YAxis stroke="#94a3b8" fontSize={11} />
                        <Tooltip 
                          contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '0.75rem', fontSize: '11px', fontFamily: 'monospace' }}
                        />
                        <Legend wrapperStyle={{ fontSize: '11px', fontFamily: 'monospace' }} />
                        <Bar 
                          dataKey="BL" 
                          stackId="a" 
                          fill="#06b6d4" 
                          name="BL (Marítimo)" 
                          cursor="pointer"
                          onClick={(data: any) => handleDocAgingFilter(data?.faixa)}
                        />
                        <Bar 
                          dataKey="CRT" 
                          stackId="a" 
                          fill="#f59e0b" 
                          name="CRT (Rodoviário)" 
                          cursor="pointer"
                          onClick={(data: any) => handleDocAgingFilter(data?.faixa)}
                        />
                        <Bar 
                          dataKey="AWB" 
                          stackId="a" 
                          fill="#818cf8" 
                          radius={[4, 4, 0, 0]} 
                          name="AWB (Aéreo)" 
                          cursor="pointer"
                          onClick={(data: any) => handleDocAgingFilter(data?.faixa)}
                        />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                {/* Gráfico 3: Aging Médio por Agente de Cargas (Interativo com clique) */}
                <div className="glass-panel rounded-xl p-5 border space-y-3" style={{background:'var(--bg-card-alt)', borderColor:'var(--border-base)'}}>
                  <div>
                    <h4 className="text-xs font-mono font-bold uppercase text-slate-200 flex items-center gap-1.5">
                      <Clock className="w-3.5 h-3.5 text-emerald-400" /> Aging Médio por Agente / Operador
                    </h4>
                    <p className="text-[11px] text-slate-400">Clique no operador para filtrar processos</p>
                  </div>

                  <div className="h-[220px] w-full cursor-pointer" title="Clique no agente para buscar">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart 
                        layout="vertical" 
                        data={(dynamicData.extendedAnalytics?.docsPorAgente || []).slice(0, 5)} 
                        margin={{ top: 5, right: 15, left: 10, bottom: 5 }}
                        onClick={(entry: any) => {
                          const ag = entry?.activePayload?.[0]?.payload?.agente;
                          if (ag) handleAgenteFilter(ag);
                        }}
                      >
                        <CartesianGrid strokeDasharray="3 3" stroke="#334155" opacity={0.4} />
                        <XAxis type="number" stroke="#94a3b8" fontSize={10} tickFormatter={v => `${v}d`} />
                        <YAxis type="category" dataKey="agente" stroke="#94a3b8" fontSize={10} width={90} />
                        <Tooltip 
                          contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '0.75rem', fontSize: '11px', fontFamily: 'monospace' }}
                          formatter={(val: any, name: any, item: any) => [`${val} dias médios (${item.payload.totalDocs} docs) - Clique p/ filtrar`, "Aging Médio"]}
                        />
                        <Bar 
                          dataKey="avgAging" 
                          fill="#10b981" 
                          radius={[0, 4, 4, 0]} 
                          name="Aging Médio (dias)" 
                          cursor="pointer"
                          onClick={(data: any) => handleAgenteFilter(data?.agente)}
                        />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </div>

              </div>

              {/* Tabela de Documentos Críticos em Aging COM PAGINAÇÃO */}
              <div className="rounded-2xl border overflow-hidden shadow-xl" style={{background:'var(--bg-card-alt)', borderColor:'var(--border-base)'}}>
                <div className="p-4 border-b flex items-center justify-between" style={{borderColor:'var(--border-base)'}}>
                  <div>
                    <h4 className="text-xs font-mono font-bold uppercase text-slate-200">
                      {currentLang === "es" 
                        ? `Procesos con Control Documental (${processosDocs.length} procesos)` 
                        : `Processos com Controle Documental (${processosDocs.length} processos)`}
                    </h4>
                    <p className="text-[11px] text-slate-400 mt-0.5">
                      {currentLang === "es"
                        ? `Mostrando ${paginatedDocsProcesses.length} de ${processosDocs.length} procesos (Página ${docsPage} de ${totalDocsPages}).`
                        : `Mostrando ${paginatedDocsProcesses.length} de ${processosDocs.length} processos (Página ${docsPage} de ${totalDocsPages}).`}
                    </p>
                  </div>
                  {docAgingFiltro && (
                    <button
                      onClick={() => { setDocAgingFiltro(null); setDocsPage(1); }}
                      className="text-xs font-mono text-amber-400 hover:text-amber-300 font-bold"
                    >
                      {currentLang === "es" ? "Limpiar Filtro de Rango" : "Limpar Filtro de Faixa"}
                    </button>
                  )}
                </div>

                <div className="w-full">
                  <table className="w-full table-fixed text-left text-xs font-mono">
                    <thead>
                      <tr className="border-b text-slate-400 text-[10px] uppercase font-bold" style={{background:'var(--bg-card)', borderColor:'var(--border-base)'}}>
                        <th className="py-2.5 px-2.5 w-[22%]">{t.colBranchProcessPo}</th>
                        <th className="py-2.5 px-2 w-[20%]">{currentLang === "es" ? "Destino / Cliente" : "Destino / Cliente"}</th>
                        <th className="py-2.5 px-2 w-[10%]">{currentLang === "es" ? "Tipo Doc" : "Tipo Doc"}</th>
                        <th className="py-2.5 px-2 w-[21%]">{currentLang === "es" ? "Número DU-E" : "Número DU-E"}</th>
                        <th className="py-2.5 px-1.5 w-[12%]">Aging</th>
                        <th className="py-2.5 px-1.5 w-[10%]">{t.status}</th>
                        <th className="py-2.5 px-1.5 w-[5%] text-center">{t.colAction}</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y" style={{borderColor:'var(--border-subtle)'}}>
                      {paginatedDocsProcesses.map(p => {
                        const isFzi = (p.filial === 'FZI' || p.referenciaLace.startsWith('FZI'));
                        return (
                          <tr 
                            key={p.id} 
                            onClick={() => setSelectedProcess(p)}
                            className="hover:bg-amber-950/20 cursor-pointer transition-colors"
                          >
                            <td className="py-2 px-2.5">
                              <div className="flex items-center gap-1.5 min-w-0">
                                <span className={`px-1.5 py-0.5 rounded text-[9px] font-bold border shrink-0 ${
                                  isFzi
                                    ? 'bg-amber-950/90 text-amber-300 border-amber-700/80' 
                                    : 'bg-cyan-950/90 text-cyan-300 border-cyan-700/80'
                                }`} title={`Filial: ${isFzi ? 'Foz do Iguaçu (FZI)' : 'Rio Grande (RGD)'}`}>
                                  {isFzi ? 'FZI' : 'RGD'}
                                </span>
                                <span className="font-bold text-blue-400 truncate text-xs" title={p.referenciaLace}>{p.referenciaLace}</span>
                              </div>
                              <span className="text-[10px] text-slate-400 block truncate pl-7" title={p.poCliente}>{p.poCliente}</span>
                            </td>
                            <td className="py-2 px-2">
                              <span className="text-white font-semibold block truncate" title={p.paisDestino}>{p.paisDestino}</span>
                              <span className="text-[10px] text-slate-400 block truncate" title={p.cliente}>{p.cliente}</span>
                            </td>
                            <td className="py-2 px-2">
                              <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-slate-800 text-cyan-300 border border-slate-700 inline-block">
                                {p.tipoDocumento}
                              </span>
                            </td>
                            <td className="py-2 px-2">
                              <span className="text-slate-200 block truncate" title={p.dueNumero || (currentLang === "es" ? "Pendiente" : "Pendente")}>
                                {p.dueNumero || (currentLang === "es" ? "Pendiente" : "Pendente")}
                              </span>
                              <span className="text-[10px] text-slate-400 block truncate">{formatDatePtBr(p.dataDueRegistro || p.dataEmissaoDoc)}</span>
                            </td>
                            <td className="py-2 px-1.5">
                              <span className={`font-bold block text-xs ${p.docAgingDias > 7 ? 'text-rose-400' : p.docAgingDias > 0 ? 'text-amber-400' : 'text-emerald-400'}`}>
                                {p.docAgingDias === 0 ? "0d (Ok)" : `${p.docAgingDias}d`}
                              </span>
                            </td>
                            <td className="py-2 px-1.5">
                              <span className={`px-1.5 py-0.5 rounded text-[10px] font-bold border inline-block ${
                                p.docStatus === 'Enviado ao Cliente' || p.docStatus === 'Emitido'
                                  ? 'bg-emerald-950 text-emerald-300 border-emerald-800'
                                  : 'bg-amber-950 text-amber-300 border-amber-800'
                              }`}>
                                {p.docStatus === 'Enviado ao Cliente' 
                                  ? (currentLang === "es" ? "Enviado al Cliente" : "Enviado ao Cliente") 
                                  : p.docStatus}
                              </span>
                            </td>
                            <td className="py-2 px-1.5 text-center" onClick={e => { e.stopPropagation(); setSelectedProcess(p); }}>
                              <button className="px-2 py-1 rounded-lg bg-amber-600/20 hover:bg-amber-600 text-amber-300 hover:text-white text-[10px] font-bold transition-all" title={t.viewDetails}>
                                {currentLang === 'es' ? 'Ver' : 'Ver'}
                              </button>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>

                {/* PAGINAÇÃO INTERATIVA TAB DOCUMENTOS */}
                <PaginationControls
                  currentPage={docsPage}
                  totalPages={totalDocsPages}
                  totalItems={processosDocs.length}
                  itemsPerPage={docsItemsPerPage}
                  onPageChange={setDocsPage}
                  onItemsPerPageChange={setDocsItemsPerPage}
                  colorScheme="amber"
                  language={currentLang}
                />
              </div>

            </div>
          </div>
        )}

        {/* ============================================================ */}
        {/* ABA 4: OCORRÊNCIAS & AVARIAS                                 */}
        {/* ============================================================ */}
        {activeTab === "ocorrencias" && (
          <div className="space-y-6 animate-fadeIn">
            <div className="glass-panel rounded-2xl p-6 shadow-xl space-y-6" style={{background:'var(--bg-card)', borderColor:'var(--border-base)'}}>
              <div>
                <span className="text-[10px] font-mono font-bold uppercase tracking-widest text-rose-400 bg-rose-950 px-2.5 py-0.5 rounded border border-rose-800/50">
                  Gestão da Qualidade & Parametrização Aduaneira
                </span>
                <h3 className="text-xl font-black tracking-tight text-white mt-1 flex items-center gap-2">
                  <AlertTriangle className="w-5 h-5 text-rose-400" /> Taxa de Ocorrências & Canais da Receita Federal
                </h3>
                <p className="text-xs text-slate-400 mt-0.5">
                  Clique nos canais ou motivos para filtrar os processos com conferência física/documental ou desvios operacionais.
                </p>
              </div>

              {/* GRID DE NOVOS GRÁFICOS DA ABA OCORRÊNCIAS & QUALIDADE */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                
                {/* Gráfico 1: Diagrama de Pareto de Causas Raiz (Interativo com clique) */}
                <div className="glass-panel rounded-xl p-5 border space-y-3" style={{background:'var(--bg-card-alt)', borderColor:'var(--border-base)'}}>
                  <div>
                    <h4 className="text-xs font-mono font-bold uppercase text-slate-200 flex items-center gap-1.5">
                      <BarChart3 className="w-3.5 h-3.5 text-rose-400" /> Diagrama de Pareto (Causas Raiz)
                    </h4>
                    <p className="text-[11px] text-slate-400">Clique na causa raiz para filtrar os processos</p>
                  </div>

                  <div className="h-[220px] w-full cursor-pointer" title="Clique no motivo para filtrar">
                    <ResponsiveContainer width="100%" height="100%">
                      <ComposedChart 
                        data={(dynamicData.extendedAnalytics?.paretoOcorrencias || []).slice(0, 5)} 
                        margin={{ top: 10, right: 10, left: -20, bottom: 5 }}
                        onClick={(entry: any) => {
                          const m = entry?.activePayload?.[0]?.payload?.motivo;
                          if (m) handleOcorrenciaMotivoFilter(m);
                        }}
                      >
                        <CartesianGrid strokeDasharray="3 3" stroke="#334155" opacity={0.4} />
                        <XAxis dataKey="motivo" stroke="#94a3b8" fontSize={9} />
                        <YAxis yAxisId="left" stroke="#94a3b8" fontSize={11} />
                        <YAxis yAxisId="right" orientation="right" domain={[0, 100]} stroke="#38bdf8" fontSize={10} tickFormatter={v => `${v}%`} />
                        <Tooltip 
                          contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '0.75rem', fontSize: '11px', fontFamily: 'monospace' }}
                          formatter={(val: any, name: any, item: any) => [`${val} (${name === 'Qtd Ocorrências' ? 'Qtd' : '% Acumulado'}) - Clique p/ filtrar`, item.payload.motivo]}
                        />
                        <Legend wrapperStyle={{ fontSize: '10px', fontFamily: 'monospace' }} />
                        <Bar 
                          yAxisId="left" 
                          dataKey="quantidade" 
                          fill="#f43f5e" 
                          radius={[4, 4, 0, 0]} 
                          name="Qtd Ocorrências" 
                          cursor="pointer"
                          onClick={(data: any) => handleOcorrenciaMotivoFilter(data?.motivo)}
                        />
                        <Line yAxisId="right" type="monotone" dataKey="acumulado" stroke="#38bdf8" strokeWidth={2.5} dot={{ r: 3 }} name="% Acumulado (Pareto)" />
                      </ComposedChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                {/* Gráfico 2: Canais Siscomex (RFB) por Planta Lactalis (Interativo com clique) */}
                <div className="glass-panel rounded-xl p-5 border space-y-3" style={{background:'var(--bg-card-alt)', borderColor:'var(--border-base)'}}>
                  <div>
                    <h4 className="text-xs font-mono font-bold uppercase text-slate-200 flex items-center gap-1.5">
                      <Building2 className="w-3.5 h-3.5 text-amber-400" /> Canais RFB por Planta Exportadora
                    </h4>
                    <p className="text-[11px] text-slate-400">Clique na unidade industrial para filtrar</p>
                  </div>

                  <div className="h-[220px] w-full cursor-pointer" title="Clique na planta para filtrar">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart 
                        data={dynamicData.extendedAnalytics?.canaisPorPlanta || []} 
                        margin={{ top: 10, right: 10, left: -20, bottom: 5 }}
                        onClick={(entry: any) => {
                          const pl = entry?.activePayload?.[0]?.payload?.planta;
                          if (pl) handlePlantaFilter(pl);
                        }}
                      >
                        <CartesianGrid strokeDasharray="3 3" stroke="#334155" opacity={0.4} />
                        <XAxis dataKey="planta" stroke="#94a3b8" fontSize={10} />
                        <YAxis stroke="#94a3b8" fontSize={11} />
                        <Tooltip 
                          contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '0.75rem', fontSize: '11px', fontFamily: 'monospace' }}
                        />
                        <Legend wrapperStyle={{ fontSize: '10px', fontFamily: 'monospace' }} />
                        <Bar 
                          dataKey="verde" 
                          stackId="a" 
                          fill="#10b981" 
                          name="Verde (Auto)" 
                          cursor="pointer"
                          onClick={(data: any) => handlePlantaFilter(data?.planta)}
                        />
                        <Bar 
                          dataKey="laranja" 
                          stackId="a" 
                          fill="#f59e0b" 
                          name="Laranja (Doc)" 
                          cursor="pointer"
                          onClick={(data: any) => handlePlantaFilter(data?.planta)}
                        />
                        <Bar 
                          dataKey="vermelho" 
                          stackId="a" 
                          fill="#f43f5e" 
                          radius={[4, 4, 0, 0]} 
                          name="Vermelho (Físico)" 
                          cursor="pointer"
                          onClick={(data: any) => handlePlantaFilter(data?.planta)}
                        />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                {/* Gráfico 3: Evolução Mensal da Taxa de Ocorrências (Interativo com clique) */}
                <div className="glass-panel rounded-xl p-5 border space-y-3" style={{background:'var(--bg-card-alt)', borderColor:'var(--border-base)'}}>
                  <div>
                    <h4 className="text-xs font-mono font-bold uppercase text-slate-200 flex items-center gap-1.5">
                      <Activity className="w-3.5 h-3.5 text-cyan-400" /> Evolução da Taxa de Ocorrências
                    </h4>
                    <p className="text-[11px] text-slate-400">Clique no mês para filtrar todo o painel</p>
                  </div>

                  <div className="h-[220px] w-full cursor-pointer" title="Clique no mês para filtrar">
                    <ResponsiveContainer width="100%" height="100%">
                      <AreaChart 
                        data={dynamicData.extendedAnalytics?.ocorrenciasTendencia || []} 
                        margin={{ top: 10, right: 10, left: -20, bottom: 5 }}
                        onClick={(e: any) => {
                          const item = e?.activePayload?.[0]?.payload;
                          handleMonthFilter(item?.mesKey, item?.mes || e?.activeLabel);
                        }}
                      >
                        <defs>
                          <linearGradient id="colorTaxaOc" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#f43f5e" stopOpacity={0.4}/>
                            <stop offset="95%" stopColor="#f43f5e" stopOpacity={0.0}/>
                          </linearGradient>
                        </defs>
                        <CartesianGrid strokeDasharray="3 3" stroke="#334155" opacity={0.4} />
                        <XAxis dataKey="mes" stroke="#94a3b8" fontSize={11} />
                        <YAxis stroke="#94a3b8" fontSize={11} tickFormatter={v => `${v}%`} />
                        <Tooltip 
                          contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '0.75rem', fontSize: '11px', fontFamily: 'monospace' }}
                          formatter={(val: any, name: any, item: any) => [`${val}% (${item.payload.totalOcorrencias} de ${item.payload.embarques} emb.) - Clique p/ filtrar`, "Taxa de Ocorrência"]}
                        />
                        <Area 
                          type="monotone" 
                          dataKey="taxa" 
                          stroke="#f43f5e" 
                          strokeWidth={2.5} 
                          fillOpacity={1} 
                          fill="url(#colorTaxaOc)" 
                          name="Taxa (%)" 
                          activeDot={{ cursor: 'pointer', onClick: (_, p: any) => handleMonthFilter(p?.payload?.mesKey, p?.payload?.mes) }} 
                        />
                      </AreaChart>
                    </ResponsiveContainer>
                  </div>
                </div>

              </div>

              {/* Parametrização Rápida de Canais RFB & Motivos */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="bg-slate-950/80 rounded-xl p-5 border border-slate-800 space-y-4">
                  <h4 className="text-xs font-mono font-bold uppercase text-slate-200">
                    Principais Motivos de Ocorrências Registradas
                  </h4>
                  <div className="space-y-3">
                    {dynamicData.ocorrenciasPorMotivo.map((oc, idx) => (
                      <div 
                        key={oc.motivo} 
                        className="space-y-1 cursor-pointer group p-1.5 rounded-lg hover:bg-slate-800/50 transition-all"
                        onClick={() => {
                          setOcorrenciaFiltro(prev => prev === oc.motivo ? null : oc.motivo);
                          setOcorrenciasPage(1);
                        }}
                      >
                        <div className="flex items-center justify-between text-xs font-mono">
                          <span className="text-slate-200 font-bold max-w-xs truncate group-hover:text-rose-400 transition-colors" title={oc.motivo}>
                            {idx + 1}. {oc.motivo}
                          </span>
                          <span className="text-rose-400 font-bold">{oc.quantidade} ocorrências ({oc.percentual}%)</span>
                        </div>
                        <div className="w-full bg-slate-800 rounded-full h-2 overflow-hidden">
                          <div 
                            className="bg-gradient-to-r from-rose-500 to-amber-400 h-full rounded-full" 
                            style={{ width: `${oc.percentual}%` }} 
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="bg-slate-950/80 rounded-xl p-5 border border-slate-800 space-y-4">
                  <h4 className="text-xs font-mono font-bold uppercase text-slate-200">
                    Filtro Rápido por Canal Siscomex (RFB)
                  </h4>
                  <div className="grid grid-cols-3 gap-3 pt-2">
                    <button 
                      onClick={() => {
                        setOcorrenciaFiltro(prev => prev === "VERDE" ? null : "VERDE");
                        setOcorrenciasPage(1);
                      }}
                      className={`p-3.5 rounded-xl border text-left transition-all ${
                        ocorrenciaFiltro === "VERDE" ? 'bg-emerald-950 border-emerald-400' : 'bg-slate-900 border-slate-800 hover:border-emerald-700'
                      }`}
                    >
                      <span className="text-[10px] font-mono uppercase text-emerald-400 font-bold">Canal Verde</span>
                      <div className="text-2xl font-black text-emerald-300 font-mono mt-1">
                        {processosFiltrados.filter(p => p.canalRfb === "VERDE").length}
                      </div>
                      <p className="text-[10px] text-slate-400">Desembaraço Automático</p>
                    </button>

                    <button 
                      onClick={() => {
                        setOcorrenciaFiltro(prev => prev === "LARANJA" ? null : "LARANJA");
                        setOcorrenciasPage(1);
                      }}
                      className={`p-3.5 rounded-xl border text-left transition-all ${
                        ocorrenciaFiltro === "LARANJA" ? 'bg-amber-950 border-amber-400' : 'bg-slate-900 border-slate-800 hover:border-amber-700'
                      }`}
                    >
                      <span className="text-[10px] font-mono uppercase text-amber-400 font-bold">{currentLang === "es" ? "Canal Naranja" : "Canal Laranja"}</span>
                      <div className="text-2xl font-black text-amber-300 font-mono mt-1">
                        {processosFiltrados.filter(p => p.canalRfb === "LARANJA").length}
                      </div>
                      <p className="text-[10px] text-slate-400">{currentLang === "es" ? "Inspección Documental" : "Conferência Documental"}</p>
                    </button>

                    <button 
                      onClick={() => {
                        setOcorrenciaFiltro(prev => prev === "VERMELHO" ? null : "VERMELHO");
                        setOcorrenciasPage(1);
                      }}
                      className={`p-3.5 rounded-xl border text-left transition-all ${
                        ocorrenciaFiltro === "VERMELHO" ? 'bg-rose-950 border-rose-400' : 'bg-slate-900 border-slate-800 hover:border-rose-700'
                      }`}
                    >
                      <span className="text-[10px] font-mono uppercase text-rose-400 font-bold">{currentLang === "es" ? "Canal Rojo" : "Canal Vermelho"}</span>
                      <div className="text-2xl font-black text-rose-300 font-mono mt-1">
                        {processosFiltrados.filter(p => p.canalRfb === "VERMELHO").length}
                      </div>
                      <p className="text-[10px] text-slate-400">{currentLang === "es" ? "Inspección Física" : "Conferência Física"}</p>
                    </button>
                  </div>
                </div>
              </div>

              {/* Tabela de Ocorrências COM PAGINAÇÃO */}
              <div className="rounded-2xl border overflow-hidden shadow-xl" style={{background:'var(--bg-card-alt)', borderColor:'var(--border-base)'}}>
                <div className="p-4 border-b flex items-center justify-between" style={{borderColor:'var(--border-base)'}}>
                  <div>
                    <h4 className="text-xs font-mono font-bold uppercase text-slate-200">
                      {currentLang === "es"
                        ? `Detalle de Procesos con Incidencias (${processosOcorrencias.length} procesos)`
                        : `Detalhamento de Processos com Ocorrências (${processosOcorrencias.length} processos)`}
                    </h4>
                    <p className="text-[11px] text-slate-400 mt-0.5">
                      {currentLang === "es"
                        ? `Mostrando ${paginatedOcorrenciasProcesses.length} de ${processosOcorrencias.length} procesos (Página ${ocorrenciasPage} de ${totalOcorrenciasPages}).`
                        : `Mostrando ${paginatedOcorrenciasProcesses.length} de ${processosOcorrencias.length} processos (Página ${ocorrenciasPage} de ${totalOcorrenciasPages}).`}
                    </p>
                  </div>
                  {ocorrenciaFiltro && (
                    <button
                      onClick={() => { setOcorrenciaFiltro(null); setOcorrenciasPage(1); }}
                      className="text-xs font-mono text-rose-400 hover:text-rose-300 font-bold"
                    >
                      {currentLang === "es" ? "Limpiar Filtro" : "Limpar Filtro"}
                    </button>
                  )}
                </div>

                <div className="w-full">
                  <table className="w-full table-fixed text-left text-xs font-mono">
                    <thead>
                      <tr className="border-b text-slate-400 text-[10px] uppercase font-bold" style={{background:'var(--bg-card)', borderColor:'var(--border-base)'}}>
                        <th className="py-2.5 px-2.5 w-[22%]">{t.colBranchProcessPo}</th>
                        <th className="py-2.5 px-2 w-[18%]">{t.colPlantDest}</th>
                        <th className="py-2.5 px-2 w-[10%]">{currentLang === "es" ? "Canal Aduana" : "Canal RFB"}</th>
                        <th className="py-2.5 px-2 w-[18%]">{currentLang === "es" ? "Situación DU-E" : "Situação DU-E"}</th>
                        <th className="py-2.5 px-2 w-[22%]">{currentLang === "es" ? "Motivo / Categoría" : "Motivo / Categoria"}</th>
                        <th className="py-2.5 px-1.5 w-[5%] text-center">{t.colAction}</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y" style={{borderColor:'var(--border-subtle)'}}>
                      {paginatedOcorrenciasProcesses.map(p => {
                        const isFzi = (p.filial === 'FZI' || p.referenciaLace.startsWith('FZI'));
                        return (
                          <tr 
                            key={p.id} 
                            onClick={() => setSelectedProcess(p)}
                            className="hover:bg-rose-950/20 cursor-pointer transition-colors"
                          >
                            <td className="py-2 px-2.5">
                              <div className="flex items-center gap-1.5 min-w-0">
                                <span className={`px-1.5 py-0.5 rounded text-[9px] font-bold border shrink-0 ${
                                  isFzi
                                    ? 'bg-amber-950/90 text-amber-300 border-amber-700/80' 
                                    : 'bg-cyan-950/90 text-cyan-300 border-cyan-700/80'
                                }`} title={`Filial: ${isFzi ? 'Foz do Iguaçu (FZI)' : 'Rio Grande (RGD)'}`}>
                                  {isFzi ? 'FZI' : 'RGD'}
                                </span>
                                <span className="font-bold text-blue-400 truncate text-xs" title={p.referenciaLace}>{p.referenciaLace}</span>
                              </div>
                              <span className="text-[10px] text-slate-400 block truncate pl-7" title={p.poCliente}>{p.poCliente}</span>
                            </td>
                            <td className="py-2 px-2">
                              <span className="text-white font-semibold block truncate" title={p.planta}>{p.planta}</span>
                              <span className="text-[10px] text-slate-400 block truncate" title={`${p.paisDestino} • ${p.cliente}`}>{p.paisDestino} • {p.cliente}</span>
                            </td>
                            <td className="py-2 px-2">
                              <span className={`px-2 py-0.5 rounded text-[10px] font-bold border inline-block ${
                                p.canalRfb === 'VERDE' ? 'bg-emerald-950 text-emerald-300 border-emerald-800' :
                                p.canalRfb === 'LARANJA' ? 'bg-amber-950 text-amber-300 border-amber-800' :
                                'bg-rose-950 text-rose-300 border-rose-800'
                              }`}>
                                {p.canalRfb === 'LARANJA' && currentLang === 'es' ? 'NARANJA' :
                                 p.canalRfb === 'VERMELHO' && currentLang === 'es' ? 'ROJO' :
                                 (p.canalRfb || (currentLang === 'es' ? 'Normal' : 'Normal'))}
                              </span>
                            </td>
                            <td className="py-2 px-2">
                              <span className="text-slate-200 block truncate" title={p.dueSituacao || (currentLang === 'es' ? 'Normal' : 'Normal')}>{p.dueSituacao || (currentLang === 'es' ? 'Normal' : 'Normal')}</span>
                              <span className="text-[10px] text-slate-400 block truncate">{p.dueNumero}</span>
                            </td>
                            <td className="py-2 px-2">
                              <span className="text-rose-300 font-bold block truncate" title={p.categoriaOcorrencia}>{p.categoriaOcorrencia}</span>
                              <span className="text-[10px] text-slate-400 block truncate" title={p.motivoOcorrencia}>{p.motivoOcorrencia}</span>
                            </td>
                            <td className="py-2 px-1.5 text-center" onClick={e => { e.stopPropagation(); setSelectedProcess(p); }}>
                              <button className="px-2 py-1 rounded-lg bg-rose-600/20 hover:bg-rose-600 text-rose-300 hover:text-white text-[10px] font-bold transition-all" title={t.viewDetails}>
                                {currentLang === 'es' ? 'Ver' : 'Ver'}
                              </button>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>

                {/* PAGINAÇÃO INTERATIVA TAB OCORRÊNCIAS */}
                <PaginationControls
                  currentPage={ocorrenciasPage}
                  totalPages={totalOcorrenciasPages}
                  totalItems={processosOcorrencias.length}
                  itemsPerPage={ocorrenciasItemsPerPage}
                  onPageChange={setOcorrenciasPage}
                  onItemsPerPageChange={setOcorrenciasItemsPerPage}
                  colorScheme="rose"
                  language={currentLang}
                />
              </div>

            </div>
          </div>
        )}

        {/* ============================================================ */}
        {/* ABA: GUIA OPERACIONAL & DICIONÁRIO DE STATUS LACTALIS        */}
        {/* ============================================================ */}
        {activeTab === "guia-operacional" && (
          <div className="space-y-6 animate-fadeIn">
            <OperationalGuidePage language={currentLang} />
          </div>
        )}

        {/* ============================================================ */}
        {/* ABA 6: AUDITORIA DA VIEW BIGQUERY                           */}
        {/* ============================================================ */}
        {activeTab === "auditoria" && (
          <div className="space-y-6 animate-fadeIn">
            <AuditViewMappingPage onBack={() => setActiveTab("visao-geral")} language={currentLang} />
          </div>
        )}

        {/* ============================================================ */}
        {/* ABA 7: DICIONÁRIO DE MÉTRICAS DO ESCOPO                     */}
        {/* ============================================================ */}
        {activeTab === "dicionario" && (
          <div className="space-y-6 animate-fadeIn">
            <AdminMetricsDictionaryPage onBack={() => setActiveTab("visao-geral")} language={currentLang} />
          </div>
        )}

      </main>

      {/* MODAL DETALHE DO PROCESSO */}
      {selectedProcess && (
        <ProcessDetailModal
          process={selectedProcess}
          onClose={() => { setSelectedProcess(null); setModalInitialTab("geral"); }}
          language={currentLang}
          initialTab={modalInitialTab}
        />
      )}

    </div>
  );
}