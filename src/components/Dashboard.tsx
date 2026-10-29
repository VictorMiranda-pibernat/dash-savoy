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
  DollarSign, 
  Building2, 
  MapPin, 
  Package, 
  Box, 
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
  LogOut,
  Globe2,
  Receipt,
  ClipboardList,
  X,
  Menu,
  Lock,
  ChevronsLeft,
  ChevronsRight,
  FileCheck2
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
  ComposedChart,
  LabelList
} from "recharts";
import { generateMockSavoyData } from "../mockSavoyData";
import type { SavoyProcessItem, SavoyDashboardData, SavoyFilterOptions, ModalType } from "../types";
import { KpiCard } from "./KpiCard";
import { ExecutiveBanner } from "./ExecutiveBanner";
import { ProcessDetailModal } from "./ProcessDetailModal";
import { AdminMetricsDictionaryPage } from "./AdminMetricsDictionaryPage";
import { OperationalGuidePage } from "./OperationalGuidePage";
import { FollowOperacionalView } from "./FollowOperacionalView";
import { ArmazenagemView } from "./ArmazenagemView";
import { PortosEFronteirasView } from "./PortosEFronteirasView";
import { ViewsManagerPage } from "./ViewsManagerPage";
import { AuditViewMappingPage } from "./AuditViewMappingPage";
import { 
  CustomGlassTooltip, 
  CustomRankingTooltip, 
  ChartGradients, 
  formatPortoChartLabel, 
  formatProdutoChartLabel,
  getCanalColor,
  getCanalGradientId
} from "./ChartComponents";
import { useTheme } from "../App";
import { formatDatePtBr, formatNumberBr } from "../utils";
import { computeDashboardDataFromProcesses } from "../analyticsUtils";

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
        >
          « {isEs ? "Primera" : "Primeira"}
        </button>
        <button
          disabled={currentPage <= 1}
          onClick={() => onPageChange(currentPage - 1)}
          className="px-2.5 py-1 rounded-lg border border-slate-700 bg-slate-900/80 text-slate-300 hover:text-white disabled:opacity-30 disabled:cursor-not-allowed transition-all"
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
        >
          {isEs ? "Siguiente" : "Próxima"} ›
        </button>
        <button
          disabled={currentPage >= totalPages}
          onClick={() => onPageChange(totalPages)}
          className="px-2.5 py-1 rounded-lg border border-slate-700 bg-slate-900/80 text-slate-300 hover:text-white disabled:opacity-30 disabled:cursor-not-allowed transition-all"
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
  onLogout 
}: DashboardProps) {
  const { theme, toggleTheme } = useTheme();
  const [currentLang, setCurrentLang] = useState<Language>(() => (userLanguage as Language) || "pt");
  const t = getTranslation(currentLang);

  type DashboardTab = "visao-geral" | "follow-operacional" | "armazenagem" | "gestor-views" | "auditoria" | "lead-time" | "modais-averbados" | "canais" | "portos" | "produtos" | "processos" | "guia-operacional" | "dicionario";
  const INTERNAL_TABS: DashboardTab[] = ["gestor-views", "auditoria", "dicionario", "guia-operacional"];
  const [activeTab, setActiveTab] = useState<DashboardTab>("follow-operacional");
  const [mobileMenuOpen, setMobileMenuOpen] = useState<boolean>(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState<boolean>(() => localStorage.getItem("savoy-sidebar") === "collapsed");

  // Modo de acesso: o link padrão é a visão do CLIENTE.
  // A área de Controle Interno só aparece com ?modo=interno (fica salvo no navegador; ?modo=cliente remove).
  const [modoInterno] = useState<boolean>(() => {
    try {
      const modo = new URLSearchParams(window.location.search).get("modo");
      if (modo === "interno") localStorage.setItem("savoy-modo", "interno");
      if (modo === "cliente") localStorage.removeItem("savoy-modo");
      return localStorage.getItem("savoy-modo") === "interno";
    } catch {
      return false;
    }
  });

  useEffect(() => {
    if (!modoInterno && INTERNAL_TABS.includes(activeTab)) setActiveTab("follow-operacional");
  }, [modoInterno, activeTab]);

  useEffect(() => {
    localStorage.setItem("savoy-sidebar", sidebarCollapsed ? "collapsed" : "expanded");
  }, [sidebarCollapsed]);
  const [selectedProcess, setSelectedProcess] = useState<SavoyProcessItem | null>(null);
  const [volumetriaChartType, setVolumetriaChartType] = useState<"bar" | "area">("bar");

  // Estados de dados da API BigQuery (Savoy)
  const [dashboardData, setDashboardData] = useState<SavoyDashboardData | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isFromBigQuery, setIsFromBigQuery] = useState<boolean>(false);
  const [isRefreshing, setIsRefreshing] = useState<boolean>(false);

  // Estados de Filtros
  const [filtros, setFiltros] = useState<SavoyFilterOptions>({
    periodoAno: "TODOS",
    periodoMes: "TODOS",
    viaTransporte: "TODOS",
    portoFronteira: "TODOS",
    canalRfb: "TODOS",
    tipoDocumento: "TODOS",
    produto: "TODOS",
    fabricante: "TODOS",
    statusGeral: "TODOS",
    busca: "",
  });

  // Paginação da Tabela de Processos
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [itemsPerPage, setItemsPerPage] = useState<number>(15);

  // Busca de Dados no Servidor Python FastAPI / BigQuery
  const loadData = async (forceRefresh = false) => {
    if (forceRefresh) setIsRefreshing(true);
    else setIsLoading(true);

    try {
      const url = `/api/savoy/dashboard${forceRefresh ? '?refresh=true' : ''}`;
      const res = await fetch(url);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const json = await res.json();
      const payload = json.data ? json.data : json;
      if (payload && payload.kpis) {
        setDashboardData(payload);
        setIsFromBigQuery(Boolean(payload.fromBigQuery));
      } else {
        throw new Error("Resposta inválida");
      }
    } catch (err) {
      console.warn("⚠️ Falha ao carregar API Savoy, utilizando fallback local:", err);
      const mock = generateMockSavoyData();
      setDashboardData(mock);
      setIsFromBigQuery(false);
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  };

  useEffect(() => {
    loadData(false);
  }, []);

  // Lista base de processos
  const rawProcessos = useMemo(() => dashboardData?.processos || [], [dashboardData]);

  // Opções Dinâmicas dos Filtros (extraídas dos dados reais)
  const filterOptionsLists = useMemo(() => {
    const anos = new Set<string>();
    const meses = new Set<string>();
    const vias = new Set<string>();
    const portos = new Set<string>();
    const canais = new Set<string>();
    const tiposDoc = new Set<string>();
    const produtos = new Set<string>();
    const fabricantes = new Set<string>();
    const statuses = new Set<string>();

    rawProcessos.forEach(p => {
      if (p.viaTransporte) vias.add(p.viaTransporte);
      if (p.portoFronteira && p.portoFronteira !== "None") portos.add(p.portoFronteira);
      if (p.canalRfb) canais.add(p.canalRfb);
      if (p.tipoDocumento) tiposDoc.add(p.tipoDocumento);
      if (p.produto && p.produto.trim() !== "") produtos.add(p.produto);
      if (p.fabricante && p.fabricante !== "None" && p.fabricante !== "null") fabricantes.add(p.fabricante);
      if (p.statusGeral) statuses.add(p.statusGeral);

      const dRef = p.dataDesembaraco || p.dataRegistroDi || p.dataChegada || p.dataEmbarque;
      if (dRef) {
        const parts = dRef.split("-");
        if (parts.length >= 2) {
          anos.add(parts[0]);
          meses.add(`${parts[0]}-${parts[1]}`);
        }
      }
    });

    return {
      anos: Array.from(anos).sort().reverse(),
      meses: Array.from(meses).sort().reverse(),
      vias: Array.from(vias).sort(),
      portos: Array.from(portos).sort(),
      canais: Array.from(canais).sort(),
      tiposDoc: Array.from(tiposDoc).sort(),
      produtos: Array.from(produtos).sort(),
      fabricantes: Array.from(fabricantes).sort(),
      statuses: Array.from(statuses).sort()
    };
  }, [rawProcessos]);

  // Processos Filtrados
  const filteredProcessos = useMemo(() => {
    const searchLower = filtros.busca.trim().toLowerCase();

    return rawProcessos.filter(p => {
      // Filtro de Ano (Competência: Data de Desembaraço)
      if (filtros.periodoAno !== "TODOS") {
        const dRef = p.dataDesembaraco || p.dataRegistroDi || p.dataChegada || p.dataEmbarque;
        if (!dRef || !dRef.startsWith(filtros.periodoAno)) return false;
      }

      // Filtro de Mês (Indexador: Data de Desembaraço)
      if (filtros.periodoMes !== "TODOS") {
        const dRef = p.dataDesembaraco || p.dataRegistroDi || p.dataChegada || p.dataEmbarque;
        if (!dRef || !dRef.startsWith(filtros.periodoMes)) return false;
      }

      // Filtro de Via
      if (filtros.viaTransporte !== "TODOS" && p.viaTransporte !== filtros.viaTransporte) {
        return false;
      }

      // Filtro de Porto / Fronteira
      if (filtros.portoFronteira !== "TODOS" && p.portoFronteira !== filtros.portoFronteira) {
        return false;
      }

      // Filtro de Canal RFB
      if (filtros.canalRfb !== "TODOS" && p.canalRfb !== filtros.canalRfb) {
        return false;
      }

      // Filtro de Tipo de Documento
      if (filtros.tipoDocumento !== "TODOS" && p.tipoDocumento !== filtros.tipoDocumento) {
        return false;
      }

      // Filtro de Produto
      if (filtros.produto !== "TODOS" && p.produto !== filtros.produto) {
        return false;
      }

      // Filtro de Fabricante
      if (filtros.fabricante !== "TODOS" && p.fabricante !== filtros.fabricante) {
        return false;
      }

      // Filtro de Status
      if (filtros.statusGeral !== "TODOS" && p.statusGeral !== filtros.statusGeral) {
        return false;
      }

      // Busca Textual
      if (searchLower) {
        const rowText = `${p.numeroProcesso} ${p.refCliente} ${p.produto} ${p.diNumero || ''} ${p.conhecimento || ''} ${p.portoFronteira} ${p.fabricante || ''}`.toLowerCase();
        if (!rowText.includes(searchLower)) return false;
      }

      return true;
    });
  }, [rawProcessos, filtros]);

  // Recalcula KPIs e gráficos em tempo real com base nos filtros
  const currentAnalytics = useMemo(() => {
    return computeDashboardDataFromProcesses(filteredProcessos);
  }, [filteredProcessos]);

  // Listas formatadas de Portos e Produtos para eixos sem truncamento
  const topPortosFormatted = useMemo(() => {
    return currentAnalytics.distribuicaoPortos.slice(0, 8).map(p => ({
      ...p,
      nomeFormatado: formatPortoChartLabel(p.porto),
      nomeCompleto: p.porto
    }));
  }, [currentAnalytics.distribuicaoPortos]);

  const topProdutosFormatted = useMemo(() => {
    return currentAnalytics.distribuicaoProdutos.slice(0, 8).map(p => ({
      ...p,
      nomeFormatado: formatProdutoChartLabel(p.produto),
      nomeCompleto: p.produto
    }));
  }, [currentAnalytics.distribuicaoProdutos]);

  // Métricas detalhadas de Modais e Volumes Averbados
  const metricasAverbacao = useMemo(() => {
    let comConhecimento = 0;
    let comDi = 0;
    let comDuimp = 0;
    let comLi = 0;
    let comLpco = 0;
    let comDesembaraco = 0;
    let comSaida = 0;

    let rodoviarioTotal = 0;
    let rodoviarioAverbado = 0;
    let maritimoTotal = 0;
    let maritimoAverbado = 0;
    let aereoTotal = 0;
    let aereoAverbado = 0;
    let fictaTotal = 0;

    filteredProcessos.forEach(p => {
      const temConhecimento = Boolean(p.conhecimento && p.conhecimento !== "None" && p.conhecimento.trim() !== "");
      if (temConhecimento) comConhecimento++;
      if (p.diNumero) comDi++;
      if (p.tipoDocumento === "DUIMP") comDuimp++;
      if (p.liNumero) comLi++;
      if (p.lpcoNumero) comLpco++;
      if (p.dataDesembaraco) comDesembaraco++;
      if (p.dataSaidaRecinto) comSaida++;

      if (p.viaTransporte === "Rodoviário") {
        rodoviarioTotal++;
        if (temConhecimento) rodoviarioAverbado++;
      } else if (p.viaTransporte === "Marítimo") {
        maritimoTotal++;
        if (temConhecimento) maritimoAverbado++;
      } else if (p.viaTransporte === "Aéreo") {
        aereoTotal++;
        if (temConhecimento) aereoAverbado++;
      } else {
        fictaTotal++;
      }
    });

    const total = filteredProcessos.length || 1;
    return {
      comConhecimento,
      taxaConhecimento: Number(((comConhecimento / total) * 100).toFixed(1)),
      comDi,
      comDuimp,
      comLi,
      taxaLi: Number(((comLi / total) * 100).toFixed(1)),
      comLpco,
      comDesembaraco,
      taxaDesembaraco: Number(((comDesembaraco / total) * 100).toFixed(1)),
      comSaida,
      modais: [
        {
          via: "Rodoviário (CRT / MIC-DTA)",
          tipo: "Rodoviário",
          total: rodoviarioTotal,
          averbados: rodoviarioAverbado,
          percentual: Number(((rodoviarioTotal / total) * 100).toFixed(1)),
          taxaAverbacao: rodoviarioTotal > 0 ? Number(((rodoviarioAverbado / rodoviarioTotal) * 100).toFixed(1)) : 0,
          leadTimeMedio: "4.5 dias",
          documentoPadrao: "CRT (Conhecimento Rodoviário de Transporte) & MIC/DTA",
          recintos: "Fronteiras Mercosul: São Borja, Uruguaiana, Foz do Iguaçu, Chuí"
        },
        {
          via: "Marítimo (Bill of Lading / CE Mercante)",
          tipo: "Marítimo",
          total: maritimoTotal,
          averbados: maritimoAverbado,
          percentual: Number(((maritimoTotal / total) * 100).toFixed(1)),
          taxaAverbacao: maritimoTotal > 0 ? Number(((maritimoAverbado / maritimoTotal) * 100).toFixed(1)) : 0,
          leadTimeMedio: "18.2 dias",
          documentoPadrao: "BL (Bill of Lading) & CE Mercante",
          recintos: "Portos de Longo Curso: Santos, Manaus, São Francisco do Sul"
        },
        {
          via: "Aéreo (Air Waybill / AWB)",
          tipo: "Aéreo",
          total: aereoTotal,
          averbados: aereoAverbado,
          percentual: Number(((aereoTotal / total) * 100).toFixed(1)),
          taxaAverbacao: aereoTotal > 0 ? Number(((aereoAverbado / aereoTotal) * 100).toFixed(1)) : 0,
          leadTimeMedio: "2.8 dias",
          documentoPadrao: "AWB (Air Waybill) / Siscomex Mantra",
          recintos: "Aeroportos Internacionais: Guarulhos, Viracopos, Confins"
        },
        {
          via: "Entrada/Saída Ficta (DAC / Entreposto)",
          tipo: "Entrada / Saída Ficta",
          total: fictaTotal,
          averbados: fictaTotal,
          percentual: Number(((fictaTotal / total) * 100).toFixed(1)),
          taxaAverbacao: 100,
          leadTimeMedio: "1.0 dia",
          documentoPadrao: "Admissão em Entreposto Aduaneiro / Regime DAC",
          recintos: "Recintos Alfandegados Especiais e Zonas Secundárias"
        }
      ]
    };
  }, [filteredProcessos]);

  // Paginação
  const totalPages = Math.ceil(filteredProcessos.length / itemsPerPage) || 1;
  const paginatedProcessos = useMemo(() => {
    const start = (currentPage - 1) * itemsPerPage;
    return filteredProcessos.slice(start, start + itemsPerPage);
  }, [filteredProcessos, currentPage, itemsPerPage]);

  // Limpa todos os filtros
  const handleClearFilters = () => {
    setFiltros({
      periodoAno: "TODOS",
      periodoMes: "TODOS",
      viaTransporte: "TODOS",
      portoFronteira: "TODOS",
      canalRfb: "TODOS",
      tipoDocumento: "TODOS",
      produto: "TODOS",
      fabricante: "TODOS",
      statusGeral: "TODOS",
      busca: "",
    });
    setCurrentPage(1);
  };

  const hasActiveFilters = Object.entries(filtros).some(([k, v]) => k !== "busca" && v !== "TODOS") || filtros.busca.trim() !== "";

  // Exportação CSV Completa
  const handleExportCsv = () => {
    if (filteredProcessos.length === 0) return;

    const headers = [
      "Processo Pibernat",
      "PO Savoy / Ref",
      "Via de Transporte",
      "Porto / Fronteira",
      "Filial Pibernat",
      "Produto",
      "Fabricante",
      "Canal RFB",
      "Documento (DI/DUIMP)",
      "Numero Documento",
      "Conhecimento Transporte",
      "CE Mercante / MIC",
      "Licenca Importacao (LI)",
      "LPCO",
      "Data Embarque",
      "Data Chegada",
      "Data Registro DI",
      "Data Desembaraco",
      "Data Liberacao",
      "Data Saida Recinto",
      "Lead Time Total (Dias)",
      "Status Geral"
    ];

    const rows = filteredProcessos.map(p => [
      `"${p.numeroProcesso || ''}"`,
      `"${p.refCliente || ''}"`,
      `"${p.viaTransporte || ''}"`,
      `"${p.portoFronteira || ''}"`,
      `"${p.filial || ''}"`,
      `"${(p.produto || '').replace(/"/g, '""')}"`,
      `"${(p.fabricante || '').replace(/"/g, '""')}"`,
      `"${p.canalRfb || ''}"`,
      `"${p.tipoDocumento || ''}"`,
      `"${p.diNumero || ''}"`,
      `"${p.conhecimento || ''}"`,
      `"${p.ceMercanteMic || ''}"`,
      `"${p.liNumero || ''}"`,
      `"${p.lpcoNumero || ''}"`,
      `"${p.dataEmbarque || ''}"`,
      `"${p.dataChegada || ''}"`,
      `"${p.dataRegistroDi || ''}"`,
      `"${p.dataDesembaraco || ''}"`,
      `"${p.dataLiberacaoMercadoria || ''}"`,
      `"${p.dataSaidaRecinto || ''}"`,
      `"${p.leadTimeTotalDias !== undefined ? p.leadTimeTotalDias : ''}"`,
      `"${p.statusGeral || ''}"`
    ]);

    const csvContent = "\uFEFF" + [headers.join(";"), ...rows.map(r => r.join(";"))].join("\n");
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.setAttribute("download", `Savoy_Importacao_KPIs_${new Date().toISOString().split("T")[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Se estiver carregando pela primeira vez
  if (isLoading && !dashboardData) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center space-y-4" style={{background:'var(--bg-page)', color:'var(--text-primary)'}}>
        <div className="relative">
          <div className="w-16 h-16 border-4 border-blue-500/20 border-t-blue-500 rounded-full animate-spin" />
          <div className="w-10 h-10 border-4 border-indigo-500/30 border-b-indigo-500 rounded-full animate-spin absolute inset-0 m-auto" />
        </div>
        <div className="text-center space-y-1">
          <h2 className="text-lg font-bold text-white tracking-wide">Carregando Portal Savoy...</h2>
          <p className="text-xs text-slate-400 font-mono">Preparando os indicadores de importação</p>
        </div>
      </div>
    );
  }

  // ============================================================
  // MENU LATERAL — agrupado por contexto de uso
  // ============================================================
  const NAV_GROUPS: { titulo: string; interno?: boolean; itens: { id: DashboardTab; label: string; desc: string; icon: React.ComponentType<{ className?: string }>; badge?: number }[] }[] = [
    {
      titulo: "Acompanhamento",
      itens: [
        { id: "follow-operacional", label: "Farol Operacional (SLA)", desc: "Prazos de SLA, semáforos e dias úteis dos processos", icon: Activity },
        { id: "armazenagem", label: "Controle de Armazenagem", desc: "Estadia em recinto, períodos de armazenagem e custos extras", icon: Box },
        { id: "processos", label: "Processos", desc: "Lista completa com ficha detalhada de cada processo", icon: ClipboardList, badge: filteredProcessos.length },
      ],
    },
    {
      titulo: "Indicadores",
      itens: [
        { id: "visao-geral", label: "Visão Geral", desc: "KPIs consolidados e volumetria mensal", icon: BarChart3 },
        { id: "lead-time", label: "Tempos de Ciclo", desc: "Lead time médio entre as etapas da importação", icon: Clock },
        { id: "modais-averbados", label: "Modais & Volumes", desc: "Distribuição por modal de transporte", icon: Truck },
        { id: "canais", label: "Parametrização RFB", desc: "Canais de conferência aduaneira", icon: ShieldCheck },
        { id: "portos", label: "Portos & Recintos", desc: "Pontos de entrada e recintos de despacho", icon: MapPin },
      ],
    },
    {
      titulo: "Controle Interno",
      interno: true,
      itens: [
        { id: "auditoria", label: "Auditoria de Dados", desc: "Data Quality Score, completude de campos e integridade das 7 views", icon: FileCheck2 },
        { id: "gestor-views", label: "Gestor de Views", desc: "Fontes conectadas, mesclagens, métricas, SLAs e armazenagem", icon: Database },
        { id: "dicionario", label: "Dicionário de KPIs", desc: "Fichas técnicas e regras de cálculo dos indicadores", icon: HelpCircle },
        { id: "guia-operacional", label: "Guia Operacional", desc: "Marcos e fluxo operacional da importação", icon: BookOpen },
      ],
    },
  ];
  const visibleNavGroups = NAV_GROUPS.filter(g => !g.interno || modoInterno);
  const currentGroup = visibleNavGroups.find(g => g.itens.some(i => i.id === activeTab));
  const currentNavItem = currentGroup?.itens.find(i => i.id === activeTab);
  const ultimaAtualizacao = dashboardData?.timestamp
    ? new Date(dashboardData.timestamp).toLocaleString("pt-BR", { day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" })
    : null;

  const handleNavigate = (id: DashboardTab) => {
    setActiveTab(id);
    setMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const getTableTitleForTab = () => {
    switch (activeTab) {
      case "lead-time":
        return "Processos Monitorados — Tempos de Ciclo & Lead Time";
      case "modais-averbados":
        return "Processos Monitorados — Modais de Transporte & Volumes CIF";
      case "canais":
        return "Processos Monitorados — Parametrização & Canais RFB";
      case "portos":
        return "Processos Monitorados — Portos & Recintos de Despacho";
      case "produtos":
        return "Processos Monitorados — Mercadorias & Insumos Cosméticos";
      case "visao-geral":
        return "Relação de Processos de Importação — Visão Consolidada Savoy";
      case "processos":
      default:
        return "Relação Detalhada de Processos de Importação";
    }
  };

  const getTableDescForTab = () => {
    switch (activeTab) {
      case "lead-time":
        return "Consulte o lead time específico de trânsito, registro e desembaraço de cada processo da Savoy";
      case "modais-averbados":
        return "Visualize as vias de transporte, valores CIF em dólar/reais e contêineres de cada operação";
      case "canais":
        return "Acompanhe os canais de conferência aduaneira (Verde, Amarelo, Vermelho) e datas de liberação";
      case "portos":
        return "Relação de processos por recinto alfandegado, porto marítimo, fronteira seca ou aeroporto";
      case "produtos":
        return "Lista de processos por insumo cosmético, matéria-prima e fornecedor internacional";
      default:
        return "Clique em qualquer processo para visualizar a ficha completa com timeline dos 7 marcos operacionais";
    }
  };

  return (
    <div className="min-h-screen flex text-slate-100 font-sans selection:bg-amber-500 selection:text-slate-950" style={{background:'var(--bg-page)'}}>

      {/* Fundo escuro do menu no celular */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-40 bg-black/60 backdrop-blur-sm lg:hidden" onClick={() => setMobileMenuOpen(false)} />
      )}

      {/* ============================================================
       * MENU LATERAL
       * ============================================================ */}
      <aside
        className={`fixed lg:sticky top-0 left-0 z-50 h-screen lg:h-[100dvh] self-start shrink-0 flex flex-col border-r transition-all duration-300 w-72 ${sidebarCollapsed ? "lg:w-[76px]" : "lg:w-64"} ${mobileMenuOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"}`}
        style={{background:'var(--bg-card)', borderColor:'var(--border-base)'}}
      >
        {/* Marca */}
        <div className={`h-16 flex items-center gap-2 border-b ${sidebarCollapsed ? "lg:justify-center px-4 lg:px-2" : "px-4"} justify-between`} style={{borderColor:'var(--border-base)'}}>
          <div className="flex items-center gap-2.5 min-w-0">
            <img src={theme === "dark" ? "/savoy_logo_white.svg" : "/savoy_logo.svg"} alt="Savoy" className="h-8 w-auto shrink-0 object-contain" />
          </div>
          <button className="lg:hidden p-1.5 rounded-lg text-slate-400 hover:text-white" onClick={() => setMobileMenuOpen(false)} aria-label="Fechar menu">
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Navegação */}
        <nav className="flex-1 overflow-y-auto no-scrollbar px-3 py-4 space-y-5">
          {visibleNavGroups.map(group => (
            <div key={group.titulo}>
              <p className={`px-2 mb-1.5 text-[10px] font-bold uppercase tracking-[0.14em] flex items-center gap-1.5 ${group.interno ? "text-rose-300/80" : "text-slate-500"} ${sidebarCollapsed ? "lg:hidden" : ""}`}>
                {group.interno && <Lock className="w-3 h-3" />}
                {group.titulo}
              </p>
              {sidebarCollapsed && <div className={`hidden lg:block mx-auto mb-2 h-px w-8 ${group.interno ? "bg-rose-500/40" : "bg-slate-700/60"}`} />}
              <div className="space-y-0.5">
                {group.itens.map(item => {
                  const Icon = item.icon;
                  const isActive = activeTab === item.id;
                  return (
                    <button
                      key={item.id}
                      onClick={() => handleNavigate(item.id)}
                      title={item.label}
                      className={`group relative w-full flex items-center gap-3 rounded-xl text-left transition-all px-3 py-2 ${sidebarCollapsed ? "lg:justify-center lg:px-0 lg:py-2.5" : ""} ${
                        isActive
                          ? "bg-amber-500/15 text-amber-500 font-bold"
                          : "text-slate-400 hover:text-slate-100 hover:bg-slate-800/50"
                      }`}
                    >
                      {isActive && <span className="absolute left-0 top-1/2 -translate-y-1/2 h-6 w-1 rounded-r-full bg-amber-400" />}
                      <Icon className={`w-4 h-4 shrink-0 ${isActive ? "text-amber-500" : "text-slate-500 group-hover:text-slate-300"}`} />
                      <span className={`flex-1 min-w-0 text-[13px] font-semibold truncate ${sidebarCollapsed ? "lg:hidden" : ""}`}>{item.label}</span>
                      {item.badge !== undefined && (
                        <span className={`text-[10px] font-mono font-bold px-1.5 py-0.5 rounded-md ${sidebarCollapsed ? "lg:hidden" : ""} ${isActive ? "bg-amber-400 text-slate-950" : "bg-slate-800 text-slate-300"}`}>
                          {formatNumberBr(item.badge)}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>

        {/* Rodapé do menu */}
        <div className="border-t p-3 space-y-1" style={{borderColor:'var(--border-base)'}}>
          <div className={`flex items-center gap-2 px-2 py-1.5 ${sidebarCollapsed ? "lg:hidden" : ""}`}>
            <img src={theme === "dark" ? "/pibernat_white.svg" : "/pibernat_dark.svg"} alt="Pibernat Logística" className="h-4 w-auto object-contain opacity-80" />
            <span className="text-[10px] text-slate-500 truncate">Operação Pibernat Logística</span>
          </div>
          <button
            onClick={() => setSidebarCollapsed(v => !v)}
            className="hidden lg:flex w-full items-center justify-center gap-2 px-3 py-2 rounded-xl text-xs text-slate-400 hover:text-white hover:bg-slate-800/50 transition-all"
            title={sidebarCollapsed ? "Expandir menu" : "Recolher menu"}
          >
            {sidebarCollapsed ? <ChevronsRight className="w-4 h-4" /> : (<><ChevronsLeft className="w-4 h-4" /><span>Recolher menu</span></>)}
          </button>
        </div>
      </aside>

      {/* ============================================================
       * ÁREA PRINCIPAL
       * ============================================================ */}
      <div className="flex-1 min-w-0 flex flex-col">

        {/* Barra superior: título da página + ações */}
        <header className="sticky top-0 z-30 backdrop-blur-xl border-b transition-colors" style={{background:'var(--glass-bg)', borderColor:'var(--border-base)'}}>
          <div className="h-16 px-4 sm:px-6 flex items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <button
                onClick={() => setMobileMenuOpen(true)}
                className="lg:hidden p-2 rounded-xl bg-slate-900 border border-slate-700 text-slate-300 hover:text-white"
                aria-label="Abrir menu"
              >
                <Menu className="w-4 h-4" />
              </button>
              <div className="min-w-0">
                <div className="hidden sm:flex items-center gap-1 text-[10px] font-semibold uppercase tracking-wider text-slate-500">
                  <span className={currentGroup?.interno ? "text-rose-300/80" : ""}>{currentGroup?.titulo}</span>
                  <ChevronRight className="w-3 h-3" />
                  <span className="text-slate-400">{currentNavItem?.label}</span>
                </div>
                <h1 className="text-base sm:text-lg font-bold text-white truncate leading-tight">{currentNavItem?.label}</h1>
                <p className="hidden md:block text-[11px] text-slate-400 truncate">{currentNavItem?.desc}</p>
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              {ultimaAtualizacao && (
                <span className="hidden xl:flex items-center gap-1.5 text-[11px] text-slate-400 px-2.5 py-1.5 rounded-xl border border-slate-800">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                  Atualizado em {ultimaAtualizacao}
                </span>
              )}
              {modoInterno && (
                <span className="hidden md:flex items-center gap-1 text-[10px] font-bold uppercase px-2 py-1 rounded-lg bg-rose-500/15 text-rose-300 border border-rose-500/30" title="Acesso com Controle Interno habilitado">
                  <Lock className="w-3 h-3" /> Interno
                </span>
              )}
              <button
                onClick={() => loadData(true)}
                disabled={isRefreshing}
                className="p-2 sm:px-3 sm:py-1.5 rounded-xl bg-slate-900 border border-slate-700 hover:border-amber-500 text-slate-300 hover:text-white text-xs font-bold transition-all flex items-center gap-1.5 shadow-sm disabled:opacity-50"
                title="Recarregar dados"
              >
                <RefreshCw className={`w-3.5 h-3.5 text-amber-400 ${isRefreshing ? 'animate-spin' : ''}`} />
                <span className="hidden sm:inline">{isRefreshing ? 'Atualizando...' : 'Atualizar'}</span>
              </button>
              <button
                onClick={handleExportCsv}
                className="p-2 sm:px-3 sm:py-1.5 rounded-xl bg-slate-900 border border-slate-700 hover:border-emerald-500 text-slate-300 hover:text-white text-xs font-bold transition-all flex items-center gap-1.5 shadow-sm"
                title="Exportar processos para planilha (CSV)"
              >
                <Download className="w-3.5 h-3.5 text-emerald-400" />
                <span className="hidden sm:inline">Exportar</span>
              </button>
              <button
                onClick={toggleTheme}
                className="p-2 rounded-xl bg-slate-900 border border-slate-700 text-slate-400 hover:text-white transition-all shadow-sm"
                title={theme === "dark" ? "Modo claro" : "Modo escuro"}
              >
                {theme === "dark" ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-indigo-400" />}
              </button>
              <button
                onClick={() => setCurrentLang(prev => (prev === "pt" ? "es" : "pt"))}
                className="hidden sm:flex px-2.5 py-1.5 rounded-xl bg-slate-900 border border-slate-700 text-xs font-mono font-bold text-slate-300 hover:text-white transition-all shadow-sm items-center gap-1"
                title="Alternar idioma (PT / ES)"
              >
                <Globe2 className="w-3.5 h-3.5 text-slate-400" />
                <span>{currentLang.toUpperCase()}</span>
              </button>
            </div>
          </div>
        </header>

      {/* ============================================================
       * CORPO DO DASHBOARD
       * ============================================================ */}
      <main className="flex-1 w-full max-w-[1600px] mx-auto px-4 sm:px-6 py-6 space-y-6">

        {/* Gestor de Views & Fontes de Dados Conectadas (Estilo Looker Studio) */}
        {activeTab === "auditoria" && (
          <AuditViewMappingPage 
            auditoria={dashboardData?.kpis?.auditoria || dashboardData?.auditoria}
            processes={rawProcessos}
            onBack={() => setActiveTab("follow-operacional")}
            language={currentLang}
          />
        )}

        {activeTab === "gestor-views" && (
          <ViewsManagerPage 
            views={dashboardData?.viewsManager?.viewsConectadas || []}
            relacionamentos={dashboardData?.viewsManager?.relacionamentos || []}
            metricMappings={dashboardData?.viewsManager?.metricMappings || []}
            slaRules={dashboardData?.viewsManager?.slaRules || []}
            armazenagemRules={dashboardData?.viewsManager?.armazenagemRules || []}
            onBackToDashboard={() => setActiveTab("follow-operacional")}
          />
        )}

        {/* Farol Operacional Savoy (SLA) */}
        {activeTab === "follow-operacional" && (
          <FollowOperacionalView 
            processes={rawProcessos}
            onSelectProcess={(p) => setSelectedProcess(p)}
            language={currentLang}
          />
        )}

        {/* Gestão de Armazenagem & Recintos Savoy (Aba ARMAZENAGEM) */}
        {activeTab === "armazenagem" && (
          <ArmazenagemView 
            processes={rawProcessos}
            onSelectProcess={(p) => setSelectedProcess(p)}
            language={currentLang}
          />
        )}

        {activeTab === "dicionario" && (
          <AdminMetricsDictionaryPage onBack={() => setActiveTab("follow-operacional")} language={currentLang} />
        )}

        {activeTab === "guia-operacional" && (
          <OperationalGuidePage language={currentLang} />
        )}

        {/* Abas analíticas e tabela de processos */}
        {activeTab !== "dicionario" && activeTab !== "guia-operacional" && activeTab !== "follow-operacional" && activeTab !== "armazenagem" && activeTab !== "gestor-views" && activeTab !== "auditoria" && (
          <>
            {/* Banner Executivo Savoy SOMENTE na Visão Geral */}
            {activeTab === "visao-geral" && (
              <ExecutiveBanner 
                processes={filteredProcessos} 
                clientName="Savoy Indústria de Cosméticos S.A." 
                language={currentLang} 
              />
            )}

            {/* ============================================================
             * BARRA DE FILTROS ESTRATÉGICOS
             * ============================================================ */}
            <div className="p-4 sm:p-5 rounded-2xl border shadow-xl relative" style={{background:'var(--bg-card)', borderColor:'var(--border-base)'}}>
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 mb-3 border-b" style={{borderColor:'var(--border-base)'}}>
                <div className="flex items-center gap-2 flex-wrap">
                  <SlidersHorizontal className="w-4 h-4 text-blue-400" />
                  <span className="text-xs font-mono font-bold uppercase tracking-wider text-slate-300">
                    Filtros de Importação & Segmentação Operacional
                  </span>
                  <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 font-bold" title="Período de competência considerado: Data de Desembaraço">
                    Indexador: Data de Desembaraço
                  </span>
                  {hasActiveFilters && (
                    <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-blue-500/20 text-blue-300 border border-blue-500/30 font-bold">
                      Filtros Ativos
                    </span>
                  )}
                </div>

                <div className="flex items-center gap-2">
                  {hasActiveFilters && (
                    <button
                      onClick={handleClearFilters}
                      className="px-2.5 py-1 rounded-lg bg-rose-500/10 border border-rose-500/30 text-rose-300 hover:text-white text-[11px] font-mono font-bold transition-all flex items-center gap-1"
                    >
                      <X className="w-3 h-3" />
                      <span>Limpar Filtros</span>
                    </button>
                  )}
                  <span className="text-xs font-mono text-slate-400">
                    <strong className="text-white">{filteredProcessos.length}</strong> de {rawProcessos.length} processos
                  </span>
                </div>
              </div>

              {/* Grid de Controles de Filtros */}
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 text-xs">
                {/* Filtro: Mês/Ano */}
                <div>
                  <label className="block text-[10px] font-mono uppercase text-slate-400 mb-1">Mês / Ano</label>
                  <select
                    value={filtros.periodoMes}
                    onChange={(e) => {
                      setFiltros(prev => ({ ...prev, periodoMes: e.target.value }));
                      setCurrentPage(1);
                    }}
                    className="w-full px-2.5 py-1.5 rounded-xl bg-slate-950 border border-slate-700/80 text-slate-200 text-xs focus:outline-none focus:border-blue-500"
                  >
                    <option value="TODOS">Todos os Meses</option>
                    {filterOptionsLists.meses.map(m => (
                      <option key={m} value={m}>{m}</option>
                    ))}
                  </select>
                </div>

                {/* Filtro: Via de Transporte */}
                <div>
                  <label className="block text-[10px] font-mono uppercase text-slate-400 mb-1">Via de Transporte</label>
                  <select
                    value={filtros.viaTransporte}
                    onChange={(e) => {
                      setFiltros(prev => ({ ...prev, viaTransporte: e.target.value }));
                      setCurrentPage(1);
                    }}
                    className="w-full px-2.5 py-1.5 rounded-xl bg-slate-950 border border-slate-700/80 text-slate-200 text-xs focus:outline-none focus:border-blue-500"
                  >
                    <option value="TODOS">Todas as Vias</option>
                    {filterOptionsLists.vias.map(v => (
                      <option key={v} value={v}>{v}</option>
                    ))}
                  </select>
                </div>

                {/* Filtro: Porto / Fronteira */}
                <div>
                  <label className="block text-[10px] font-mono uppercase text-slate-400 mb-1">Porto / Fronteira</label>
                  <select
                    value={filtros.portoFronteira}
                    onChange={(e) => {
                      setFiltros(prev => ({ ...prev, portoFronteira: e.target.value }));
                      setCurrentPage(1);
                    }}
                    className="w-full px-2.5 py-1.5 rounded-xl bg-slate-950 border border-slate-700/80 text-slate-200 text-xs focus:outline-none focus:border-blue-500"
                  >
                    <option value="TODOS">Todos os Pontos</option>
                    {filterOptionsLists.portos.map(p => (
                      <option key={p} value={p}>{p}</option>
                    ))}
                  </select>
                </div>

                {/* Filtro: Canal RFB */}
                <div>
                  <label className="block text-[10px] font-mono uppercase text-slate-400 mb-1">Canal RFB</label>
                  <select
                    value={filtros.canalRfb}
                    onChange={(e) => {
                      setFiltros(prev => ({ ...prev, canalRfb: e.target.value }));
                      setCurrentPage(1);
                    }}
                    className="w-full px-2.5 py-1.5 rounded-xl bg-slate-950 border border-slate-700/80 text-slate-200 text-xs focus:outline-none focus:border-blue-500"
                  >
                    <option value="TODOS">Todos os Canais</option>
                    {filterOptionsLists.canais.map(c => {
                      const displayLabel = c === "VERDE" ? "🟢 Verde (RFB)" :
                        c === "AMARELO" || c === "LARANJA" ? "🟠 Laranja (RFB)" :
                        c === "VERMELHO" ? "🔴 Vermelho (RFB)" :
                        c === "CINZA" ? "⚪ Cinza (RFB)" :
                        "⚪ Não Parametrizado";
                      return (
                        <option key={c} value={c}>{displayLabel}</option>
                      );
                    })}
                  </select>
                </div>

                {/* Filtro: Tipo de Documento */}
                <div>
                  <label className="block text-[10px] font-mono uppercase text-slate-400 mb-1">Tipo de Declaração</label>
                  <select
                    value={filtros.tipoDocumento}
                    onChange={(e) => {
                      setFiltros(prev => ({ ...prev, tipoDocumento: e.target.value }));
                      setCurrentPage(1);
                    }}
                    className="w-full px-2.5 py-1.5 rounded-xl bg-slate-950 border border-slate-700/80 text-slate-200 text-xs focus:outline-none focus:border-blue-500"
                  >
                    <option value="TODOS">Todos (DI e DUIMP)</option>
                    <option value="DI">DI (Declaração de Importação)</option>
                    <option value="DUIMP">Nova DUIMP (Portal Único)</option>
                  </select>
                </div>

                {/* Filtro: Status Geral */}
                <div>
                  <label className="block text-[10px] font-mono uppercase text-slate-400 mb-1">Status Operacional</label>
                  <select
                    value={filtros.statusGeral}
                    onChange={(e) => {
                      setFiltros(prev => ({ ...prev, statusGeral: e.target.value }));
                      setCurrentPage(1);
                    }}
                    className="w-full px-2.5 py-1.5 rounded-xl bg-slate-950 border border-slate-700/80 text-slate-200 text-xs focus:outline-none focus:border-blue-500"
                  >
                    <option value="TODOS">Todos os Status</option>
                    {filterOptionsLists.statuses.map(s => (
                      <option key={s} value={s}>{s}</option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Barra de Busca Textual */}
              <div className="mt-3 pt-3 border-t flex items-center gap-2" style={{borderColor:'var(--border-base)'}}>
                <div className="relative flex-1">
                  <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
                  <input
                    type="text"
                    value={filtros.busca}
                    onChange={(e) => {
                      setFiltros(prev => ({ ...prev, busca: e.target.value }));
                      setCurrentPage(1);
                    }}
                    placeholder="Buscar por número do processo (ex: SBJI2551852), PO Savoy, produto, DI, CRT/BL, fabricante..."
                    className="w-full pl-9 pr-4 py-2 rounded-xl bg-slate-950 border border-slate-700/80 text-xs text-slate-100 placeholder:text-slate-600 focus:outline-none focus:border-blue-500 transition-all"
                  />
                  {filtros.busca && (
                    <button
                      onClick={() => setFiltros(prev => ({ ...prev, busca: "" }))}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-white"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>
            </div>

            {/* ============================================================
             * ABA: VISÃO GERAL & VOLUMETRIA
             * ============================================================ */}
            {activeTab === "visao-geral" && (
              <div className="space-y-6">
                
                {/* Grade de Cards de KPIs */}
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
                  <KpiCard
                    title="Total de Processos"
                    value={formatNumberBr(currentAnalytics.kpis.totalProcessos)}
                    change={`${((currentAnalytics.kpis.totalProcessos / (rawProcessos.length || 1)) * 100).toFixed(0)}% da base`}
                    isPositive={true}
                    subtitle="Operações de importação"
                  />
                  <KpiCard
                    title="Taxa Canal Verde"
                    value={`${currentAnalytics.kpis.taxaCanalVerdePercent}%`}
                    change={`${currentAnalytics.kpis.totalCanalVerde} processos`}
                    isPositive={currentAnalytics.kpis.taxaCanalVerdePercent >= 95}
                    subtitle="Desembaraço imediato RFB"
                  />
                  <KpiCard
                    title="Lead Time Médio"
                    value={`${currentAnalytics.kpis.leadTimeMedioGeralDias}d`}
                    change="Embarque até Saída"
                    isPositive={currentAnalytics.kpis.leadTimeMedioGeralDias <= 10}
                    subtitle="Ciclo total porta a porta"
                  />
                  <KpiCard
                    title="Processos Concluídos"
                    value={formatNumberBr(currentAnalytics.kpis.processosConcluidos)}
                    change={`${((currentAnalytics.kpis.processosConcluidos / (currentAnalytics.kpis.totalProcessos || 1)) * 100).toFixed(0)}% finalizados`}
                    isPositive={true}
                    subtitle="Saída física do recinto"
                  />
                  <KpiCard
                    title="Adoção Nova DUIMP"
                    value={`${currentAnalytics.kpis.taxaAdocaoDuimpPercent}%`}
                    change={`${currentAnalytics.kpis.totalDuimp} DUIMPs`}
                    isPositive={true}
                    subtitle="Portal Único Siscomex"
                  />
                  <KpiCard
                    title="Cobertura de LIs"
                    value={formatNumberBr(currentAnalytics.kpis.totalComLi)}
                    change={`${((currentAnalytics.kpis.totalComLi / (currentAnalytics.kpis.totalProcessos || 1)) * 100).toFixed(0)}% com licença`}
                    isPositive={true}
                    subtitle="Licenças prévias Siscomex"
                  />
                </div>

                {/* Gráficos de Volumetria Mensal e Distribuição de Canais */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                  
                  {/* Gráfico 1: Volumetria Mensal por Via */}
                  <div className="lg:col-span-2 p-5 rounded-2xl border shadow-xl flex flex-col justify-between" style={{background:'var(--bg-card)', borderColor:'var(--border-base)'}}>
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-3 mb-2 border-b gap-2" style={{borderColor:'var(--border-base)'}}>
                      <div>
                        <h3 className="text-sm font-bold text-white flex items-center gap-2">
                          <BarChart3 className="w-4 h-4 text-cyan-400" />
                          <span>Volumetria Mensal de Processos por Via de Transporte</span>
                        </h3>
                        <p className="text-[11px] text-slate-400">Distribuição mensal entre modais Rodoviário, Marítimo e Aéreo</p>
                      </div>
                      
                      <div className="flex items-center gap-2">
                        {/* Seletor de Tipo de Gráfico: Barras vs Curva de Área */}
                        <div className="flex items-center bg-slate-900/90 p-0.5 rounded-lg border border-slate-800 text-[10px] font-mono">
                          <button
                            type="button"
                            onClick={() => setVolumetriaChartType("bar")}
                            className={`px-2.5 py-1 rounded-md transition-all font-semibold ${
                              volumetriaChartType === "bar" 
                                ? "bg-blue-600 text-white shadow-sm" 
                                : "text-slate-400 hover:text-slate-200"
                            }`}
                          >
                            Barras
                          </button>
                          <button
                            type="button"
                            onClick={() => setVolumetriaChartType("area")}
                            className={`px-2.5 py-1 rounded-md transition-all font-semibold ${
                              volumetriaChartType === "area" 
                                ? "bg-blue-600 text-white shadow-sm" 
                                : "text-slate-400 hover:text-slate-200"
                            }`}
                          >
                            Área
                          </button>
                        </div>

                        <span className="text-[10px] font-mono text-slate-400 bg-slate-900 px-2.5 py-1 rounded-lg border border-slate-800">
                          Total: {formatNumberBr(currentAnalytics.kpis.totalProcessos)} proc.
                        </span>
                      </div>
                    </div>

                    <div className="h-72 w-full pt-2">
                      <ResponsiveContainer width="100%" height="100%">
                        {volumetriaChartType === "bar" ? (
                          <BarChart data={currentAnalytics.volumetriaPorMes} margin={{ top: 10, right: 15, left: -10, bottom: 0 }}>
                            <ChartGradients />
                            <CartesianGrid strokeDasharray="3 3" stroke="#334155" opacity={0.35} />
                            <XAxis dataKey="mes" stroke="#94a3b8" tick={{ fontSize: 11, fontWeight: 500 }} />
                            <YAxis stroke="#94a3b8" tick={{ fontSize: 11 }} />
                            <Tooltip content={<CustomGlassTooltip />} />
                            <Legend wrapperStyle={{ fontSize: 11, paddingTop: 10 }} />
                            <Bar dataKey="rodoviario" name="Rodoviário" fill="url(#gradRodoviario)" stackId="a" radius={[0, 0, 0, 0]} />
                            <Bar dataKey="maritimo" name="Marítimo" fill="url(#gradMaritimo)" stackId="a" radius={[0, 0, 0, 0]} />
                            <Bar dataKey="aereo" name="Aéreo" fill="url(#gradAereo)" stackId="a" radius={[6, 6, 0, 0]} />
                          </BarChart>
                        ) : (
                          <AreaChart data={currentAnalytics.volumetriaPorMes} margin={{ top: 10, right: 15, left: -10, bottom: 0 }}>
                            <ChartGradients />
                            <CartesianGrid strokeDasharray="3 3" stroke="#334155" opacity={0.35} />
                            <XAxis dataKey="mes" stroke="#94a3b8" tick={{ fontSize: 11 }} />
                            <YAxis stroke="#94a3b8" tick={{ fontSize: 11 }} />
                            <Tooltip content={<CustomGlassTooltip />} />
                            <Legend wrapperStyle={{ fontSize: 11, paddingTop: 10 }} />
                            <Area type="monotone" dataKey="rodoviario" name="Rodoviário" stroke="#f59e0b" strokeWidth={2} fillOpacity={0.25} fill="url(#gradRodoviario)" />
                            <Area type="monotone" dataKey="maritimo" name="Marítimo" stroke="#06b6d4" strokeWidth={2} fillOpacity={0.25} fill="url(#gradMaritimo)" />
                            <Area type="monotone" dataKey="aereo" name="Aéreo" stroke="#818cf8" strokeWidth={2} fillOpacity={0.25} fill="url(#gradAereo)" />
                          </AreaChart>
                        )}
                      </ResponsiveContainer>
                    </div>
                  </div>

                  {/* Gráfico 2: Distribuição de Canais RFB */}
                  <div className="p-5 rounded-2xl border shadow-xl flex flex-col justify-between" style={{background:'var(--bg-card)', borderColor:'var(--border-base)'}}>
                    <div className="pb-3 mb-2 border-b" style={{borderColor:'var(--border-base)'}}>
                      <h3 className="text-sm font-bold text-white flex items-center gap-2">
                        <ShieldCheck className="w-4 h-4 text-emerald-400" />
                        <span>Parametrização Receita Federal (RFB)</span>
                      </h3>
                      <p className="text-[11px] text-slate-400">Distribuição entre canais Verde, Laranja, Vermelho e Cinza</p>
                    </div>

                    <div className="h-56 w-full relative flex items-center justify-center">
                      <ResponsiveContainer width="100%" height="100%">
                        <PieChart>
                          <ChartGradients />
                          <Pie
                            data={currentAnalytics.distribuicaoCanais}
                            dataKey="quantidade"
                            nameKey="canal"
                            cx="50%"
                            cy="50%"
                            innerRadius={58}
                            outerRadius={84}
                            paddingAngle={3}
                            cornerRadius={6}
                          >
                            {currentAnalytics.distribuicaoCanais.map((entry, index) => (
                              <Cell 
                                key={`cell-ov-canal-${index}`} 
                                fill={getCanalGradientId(entry.canal)} 
                                stroke="#0f172a" 
                                strokeWidth={2} 
                              />
                            ))}
                          </Pie>
                          <Tooltip content={<CustomGlassTooltip />} />
                        </PieChart>
                      </ResponsiveContainer>
                      <div className="absolute inset-0 m-auto flex flex-col items-center justify-center pointer-events-none text-center">
                        <span className="text-2xl font-black text-emerald-400 font-mono tracking-tight drop-shadow-sm">
                          {currentAnalytics.kpis.taxaCanalVerdePercent}%
                        </span>
                        <span className="text-[10px] text-slate-300 font-bold uppercase tracking-wider font-mono">Canal Verde</span>
                      </div>
                    </div>

                    <div className="space-y-2 pt-2 border-t border-slate-800 text-xs">
                      {currentAnalytics.distribuicaoCanais.filter(c => c.quantidade > 0).map((c, i) => {
                        const corSolida = getCanalColor(c.canal);
                        return (
                          <div key={i} className="space-y-1">
                            <div className="flex items-center justify-between text-[11px]">
                              <span className="flex items-center gap-1.5 font-bold text-slate-200">
                                <span className="w-2.5 h-2.5 rounded-full shrink-0 shadow-sm" style={{ backgroundColor: corSolida }} />
                                <span>{c.canal.split("(")[0].trim()}</span>
                              </span>
                              <span className="font-mono text-slate-200 font-bold">
                                {formatNumberBr(c.quantidade)} <span className="text-slate-400 font-normal">({c.percentual}%)</span>
                              </span>
                            </div>
                            <div className="w-full h-1 bg-slate-800 rounded-full overflow-hidden">
                              <div className="h-full rounded-full transition-all" style={{ width: `${c.percentual}%`, backgroundColor: corSolida }} />
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                </div>

                {/* ============================================================
                 * SEÇÃO: MODAIS DE TRANSPORTE & VOLUMES AVERBADOS
                 * ============================================================ */}
                <div className="p-5 rounded-2xl border shadow-xl space-y-4" style={{background:'var(--bg-card)', borderColor:'var(--border-base)'}}>
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b" style={{borderColor:'var(--border-base)'}}>
                    <div>
                      <h3 className="text-sm font-bold text-white flex items-center gap-2">
                        <Truck className="w-4 h-4 text-amber-400" />
                        <span>Modais de Transporte & Volumes Averbados</span>
                      </h3>
                      <p className="text-[11px] text-slate-400">
                        Cobertura de conhecimentos de transporte (CRT, BL, AWB, CE Mercante, MIC-DTA) e conformidade de averbação aduaneira
                      </p>
                    </div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-[10px] font-mono bg-blue-950 text-blue-300 border border-blue-800 px-2.5 py-1 rounded-lg font-bold">
                        Averbação Global: {metricasAverbacao.taxaConhecimento}%
                      </span>
                      <button 
                        onClick={() => setActiveTab("modais-averbados")}
                        className="text-[11px] font-mono text-cyan-400 hover:text-cyan-300 underline font-bold"
                      >
                        Ver análise detalhada →
                      </button>
                    </div>
                  </div>

                  {/* 4 Cards dos Modais e Volumes Averbados */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                    {metricasAverbacao.modais.map((m, idx) => (
                      <div key={idx} className="p-4 rounded-xl bg-slate-900/80 border border-slate-800 space-y-2 flex flex-col justify-between hover:border-slate-700 transition-all">
                        <div>
                          <div className="flex items-center justify-between mb-1.5">
                            <span className="text-xs font-bold text-white flex items-center gap-1.5">
                              {m.tipo === "Rodoviário" && <Truck className="w-4 h-4 text-amber-400" />}
                              {m.tipo === "Marítimo" && <Ship className="w-4 h-4 text-cyan-400" />}
                              {m.tipo === "Aéreo" && <Plane className="w-4 h-4 text-indigo-400" />}
                              {m.tipo !== "Rodoviário" && m.tipo !== "Marítimo" && m.tipo !== "Aéreo" && <Package className="w-4 h-4 text-slate-400" />}
                              <span>{m.tipo}</span>
                            </span>
                            <span className="text-xs font-mono font-bold text-slate-400">{m.percentual}%</span>
                          </div>
                          <div className="text-2xl font-black font-mono text-white mb-1">
                            {formatNumberBr(m.total)} <span className="text-xs font-normal text-slate-400">processos</span>
                          </div>
                          <div className="text-[11px] text-slate-300">
                            <strong>{formatNumberBr(m.averbados)}</strong> averbados ({m.taxaAverbacao}%)
                          </div>
                          <p className="text-[10px] text-slate-400 leading-tight mt-1">{m.documentoPadrao}</p>
                        </div>
                        <div className="pt-2 border-t border-slate-800 text-[10px] font-mono text-slate-400 flex items-center justify-between">
                          <span>Lead time:</span>
                          <span className="text-white font-bold">{m.leadTimeMedio}</span>
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Resumo de Averbações de Documentação Aduaneira */}
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2">
                    <div className="p-3 rounded-xl bg-slate-950/60 border border-slate-800/80">
                      <span className="text-[10px] font-mono text-slate-400 block uppercase">Conhecimentos Averbados</span>
                      <div className="text-lg font-black font-mono text-white">{metricasAverbacao.comConhecimento}</div>
                      <span className="text-[10px] text-emerald-400 font-mono font-bold">{metricasAverbacao.taxaConhecimento}% de conformidade</span>
                    </div>
                    <div className="p-3 rounded-xl bg-slate-950/60 border border-slate-800/80">
                      <span className="text-[10px] font-mono text-slate-400 block uppercase">Declarações Registradas</span>
                      <div className="text-lg font-black font-mono text-white">{metricasAverbacao.comDi + metricasAverbacao.comDuimp}</div>
                      <span className="text-[10px] text-indigo-400 font-mono font-bold">{metricasAverbacao.comDuimp} DUIMPs • {metricasAverbacao.comDi} DIs</span>
                    </div>
                    <div className="p-3 rounded-xl bg-slate-950/60 border border-slate-800/80">
                      <span className="text-[10px] font-mono text-slate-400 block uppercase">Licenciamento Siscomex</span>
                      <div className="text-lg font-black font-mono text-white">{metricasAverbacao.comLi}</div>
                      <span className="text-[10px] text-sky-400 font-mono font-bold">{metricasAverbacao.taxaLi}% com LI deferida</span>
                    </div>
                    <div className="p-3 rounded-xl bg-slate-950/60 border border-slate-800/80">
                      <span className="text-[10px] font-mono text-slate-400 block uppercase">Desembaraço Concluído</span>
                      <div className="text-lg font-black font-mono text-white">{metricasAverbacao.comDesembaraco}</div>
                      <span className="text-[10px] text-amber-400 font-mono font-bold">{metricasAverbacao.taxaDesembaraco}% desembaraçados</span>
                    </div>
                  </div>
                </div>

                {/* Gráficos Secundários: Top Portos e Top Produtos */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  
                  {/* Top Portos & Fronteiras */}
                  <div className="p-5 rounded-2xl border shadow-xl flex flex-col justify-between" style={{background:'var(--bg-card)', borderColor:'var(--border-base)'}}>
                    <div className="flex items-center justify-between pb-3 mb-3 border-b" style={{borderColor:'var(--border-base)'}}>
                      <h3 className="text-sm font-bold text-white flex items-center gap-2">
                        <MapPin className="w-4 h-4 text-cyan-400" />
                        <span>Principais Pontos de Entrada / Fronteiras Aduaneiras</span>
                      </h3>
                      <span className="text-[10px] font-mono text-slate-400 bg-slate-900 px-2.5 py-1 rounded-lg border border-slate-800">
                        Ranking Top 8
                      </span>
                    </div>

                    <div className="h-72 w-full">
                      <ResponsiveContainer width="100%" height="100%">
                        <BarChart
                          data={topPortosFormatted}
                          layout="vertical"
                          margin={{ top: 5, right: 55, left: 10, bottom: 5 }}
                        >
                          <ChartGradients />
                          <CartesianGrid strokeDasharray="3 3" stroke="#334155" horizontal={false} opacity={0.3} />
                          <XAxis 
                            type="number" 
                            stroke="#64748b" 
                            tick={{ fontSize: 10, fill: "#94a3b8" }} 
                            tickLine={false} 
                            axisLine={false}
                            domain={[0, (dataMax: number) => Math.ceil(dataMax * 1.15)]}
                          />
                          <YAxis 
                            type="category" 
                            dataKey="nomeFormatado" 
                            stroke="#64748b" 
                            tick={{ fontSize: 11, fontWeight: 500, fill: "#cbd5e1" }} 
                            tickLine={false}
                            axisLine={false}
                            width={180} 
                          />
                          <Tooltip content={<CustomRankingTooltip />} />
                          <Bar 
                            dataKey="quantidade" 
                            name="Processos" 
                            fill="url(#gradPortos)" 
                            radius={[0, 8, 8, 0]}
                            background={{ fill: 'rgba(255, 255, 255, 0.02)', radius: [0, 8, 8, 0] }}
                          >
                            <LabelList dataKey="quantidade" position="right" fill="#e2e8f0" fontSize={11} fontWeight={700} formatter={(v: number) => formatNumberBr(v)} />
                          </Bar>
                        </BarChart>
                      </ResponsiveContainer>
                    </div>
                  </div>

                  {/* Top Mercadorias / Produtos */}
                  <div className="p-5 rounded-2xl border shadow-xl flex flex-col justify-between" style={{background:'var(--bg-card)', borderColor:'var(--border-base)'}}>
                    <div className="flex items-center justify-between pb-3 mb-3 border-b" style={{borderColor:'var(--border-base)'}}>
                      <h3 className="text-sm font-bold text-white flex items-center gap-2">
                        <Package className="w-4 h-4 text-emerald-400" />
                        <span>Mix de Mercadorias Importadas (Top Produtos)</span>
                      </h3>
                      <span className="text-[10px] font-mono text-slate-400 bg-slate-900 px-2.5 py-1 rounded-lg border border-slate-800">
                        Ranking Top 8
                      </span>
                    </div>

                    <div className="h-72 w-full">
                      <ResponsiveContainer width="100%" height="100%">
                        <BarChart
                          data={topProdutosFormatted}
                          layout="vertical"
                          margin={{ top: 5, right: 55, left: 10, bottom: 5 }}
                        >
                          <ChartGradients />
                          <CartesianGrid strokeDasharray="3 3" stroke="#334155" horizontal={false} opacity={0.3} />
                          <XAxis 
                            type="number" 
                            stroke="#64748b" 
                            tick={{ fontSize: 10, fill: "#94a3b8" }} 
                            tickLine={false} 
                            axisLine={false}
                            domain={[0, (dataMax: number) => Math.ceil(dataMax * 1.15)]}
                          />
                          <YAxis 
                            type="category" 
                            dataKey="nomeFormatado" 
                            stroke="#64748b" 
                            tick={{ fontSize: 11, fontWeight: 500, fill: "#cbd5e1" }} 
                            tickLine={false}
                            axisLine={false}
                            width={180} 
                          />
                          <Tooltip content={<CustomRankingTooltip />} />
                          <Bar 
                            dataKey="quantidade" 
                            name="Processos" 
                            fill="url(#gradProdutos)" 
                            radius={[0, 8, 8, 0]}
                            background={{ fill: 'rgba(255, 255, 255, 0.02)', radius: [0, 8, 8, 0] }}
                          >
                            <LabelList dataKey="quantidade" position="right" fill="#e2e8f0" fontSize={11} fontWeight={700} formatter={(v: number) => formatNumberBr(v)} />
                          </Bar>
                        </BarChart>
                      </ResponsiveContainer>
                    </div>
                  </div>

                </div>

              </div>
            )}

            {/* ============================================================
             * ABA: TEMPOS DE CICLO & LEAD TIME
             * ============================================================ */}
            {activeTab === "lead-time" && (
              <div className="space-y-6">
                <div className="p-5 rounded-2xl border shadow-xl" style={{background:'var(--bg-card)', borderColor:'var(--border-base)'}}>
                  <div className="flex items-center justify-between pb-4 mb-4 border-b" style={{borderColor:'var(--border-base)'}}>
                    <div>
                      <h3 className="text-base font-bold text-white flex items-center gap-2">
                        <Clock className="w-5 h-5 text-emerald-400" />
                        <span>Funil de Lead Time das 5 Etapas do Fluxo de Importação</span>
                      </h3>
                      <p className="text-xs text-slate-400">
                        Tempo médio em dias corridos entre cada marco operacional
                      </p>
                    </div>
                    <div className="text-right">
                      <span className="text-xs font-mono text-slate-400 block">Lead Time Total Médio</span>
                      <span className="text-xl font-black text-emerald-400 font-mono">
                        {currentAnalytics.kpis.leadTimeMedioGeralDias} dias
                      </span>
                    </div>
                  </div>

                  {/* Grade dos 5 Passos do Funil */}
                  <div className="grid grid-cols-1 md:grid-cols-5 gap-3">
                    {currentAnalytics.leadTimeEtapas.map((etapa, idx) => (
                      <div 
                        key={idx}
                        className="p-4 rounded-xl bg-slate-900/80 border border-slate-800 space-y-2 flex flex-col justify-between"
                      >
                        <div>
                          <div className="flex items-center justify-between mb-1">
                            <span className="w-6 h-6 rounded-md bg-blue-950 text-blue-400 font-mono text-xs font-bold flex items-center justify-center border border-blue-900">
                              0{idx + 1}
                            </span>
                            <span className="text-lg font-black font-mono text-white">
                              {etapa.diasMedios}d
                            </span>
                          </div>
                          <h4 className="text-xs font-bold text-slate-200 mb-1">{etapa.etapa}</h4>
                          <p className="text-[11px] text-slate-400 leading-relaxed">{etapa.descricao}</p>
                        </div>
                        <div className="pt-2 border-t border-slate-800 text-[10px] font-mono text-slate-400">
                          {etapa.totalProcessos} processos medidos
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Gráficos Visuais de Lead Time: Por Etapa e Comparativo por Modal */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  {/* Gráfico 1: Duração Média por Etapa do Processo */}
                  <div className="p-5 rounded-2xl border shadow-xl flex flex-col justify-between" style={{background:'var(--bg-card)', borderColor:'var(--border-base)'}}>
                    <div className="flex items-center justify-between pb-3 mb-2 border-b" style={{borderColor:'var(--border-base)'}}>
                      <div>
                        <h4 className="text-sm font-bold text-white flex items-center gap-2">
                          <Clock className="w-4 h-4 text-emerald-400" />
                          <span>Duração Média por Etapa do Processo Aduaneiro</span>
                        </h4>
                        <p className="text-[11px] text-slate-400">Dias médios decorridos entre os marcos operacionais</p>
                      </div>
                      <span className="text-[10px] font-mono text-slate-400 bg-slate-900 px-2.5 py-1 rounded-lg border border-slate-800">
                        Total: {currentAnalytics.kpis.leadTimeMedioGeralDias} dias
                      </span>
                    </div>

                    <div className="h-72 w-full pt-2">
                      <ResponsiveContainer width="100%" height="100%">
                        <BarChart
                          data={currentAnalytics.leadTimeEtapas.slice(0, 4).map(e => ({
                            ...e,
                            nomeCurto: e.etapa.replace(/\s*\(.*\)/, '').replace(/->/g, '→')
                          }))}
                          layout="vertical"
                          margin={{ top: 10, right: 45, left: 15, bottom: 5 }}
                        >
                          <ChartGradients />
                          <CartesianGrid strokeDasharray="3 3" stroke="#334155" horizontal={false} opacity={0.35} />
                          <XAxis type="number" stroke="#94a3b8" tick={{ fontSize: 11 }} />
                          <YAxis 
                            dataKey="nomeCurto" 
                            type="category" 
                            stroke="#94a3b8" 
                            tick={{ fontSize: 11, fontWeight: 600 }} 
                            width={140} 
                          />
                          <Tooltip 
                            content={({ active, payload }) => {
                              if (active && payload && payload.length) {
                                const item = payload[0].payload;
                                return (
                                  <div className="p-3 bg-slate-900/95 border border-slate-700 rounded-xl shadow-2xl text-xs space-y-1">
                                    <strong className="text-white block font-bold">{item.etapa}</strong>
                                    <div className="text-emerald-400 font-mono font-bold text-sm">
                                      {item.diasMedios} dias médios
                                    </div>
                                    <div className="text-slate-400 text-[11px]">
                                      {item.descricao}
                                    </div>
                                  </div>
                                );
                              }
                              return null;
                            }}
                          />
                          <Bar dataKey="diasMedios" name="Dias Médios" fill="url(#gradCanalVerde)" radius={[0, 8, 8, 0]}>
                            <LabelList dataKey="diasMedios" position="right" fill="#94a3b8" fontSize={11} fontWeight={700} formatter={(v: number) => `${v}d`} />
                          </Bar>
                        </BarChart>
                      </ResponsiveContainer>
                    </div>
                  </div>

                  {/* Gráfico 2: Comparativo de Lead Time Total por Modal */}
                  <div className="p-5 rounded-2xl border shadow-xl flex flex-col justify-between" style={{background:'var(--bg-card)', borderColor:'var(--border-base)'}}>
                    <div className="flex items-center justify-between pb-3 mb-2 border-b" style={{borderColor:'var(--border-base)'}}>
                      <div>
                        <h4 className="text-sm font-bold text-white flex items-center gap-2">
                          <Truck className="w-4 h-4 text-amber-400" />
                          <span>Comparativo de Lead Time Total por Modal de Transporte</span>
                        </h4>
                        <p className="text-[11px] text-slate-400">Tempo médio porta a porta (Embarque até Saída do Recinto)</p>
                      </div>
                      <span className="text-[10px] font-mono text-slate-400 bg-slate-900 px-2.5 py-1 rounded-lg border border-slate-800">
                        Benchmark Operacional
                      </span>
                    </div>

                    <div className="h-72 w-full pt-2">
                      <ResponsiveContainer width="100%" height="100%">
                        <BarChart
                          data={[
                            { modal: "Rodoviário (Fronteiras)", dias: 4.5, obs: "São Borja, Uruguaiana, Foz" },
                            { modal: "Marítimo (Longo Curso)", dias: 18.2, obs: "Santos, Manaus, SFS" },
                            { modal: "Aéreo (Prioritário)", dias: 2.8, obs: "Guarulhos, Viracopos" }
                          ]}
                          margin={{ top: 20, right: 25, left: -10, bottom: 5 }}
                        >
                          <ChartGradients />
                          <CartesianGrid strokeDasharray="3 3" stroke="#334155" opacity={0.35} />
                          <XAxis dataKey="modal" stroke="#94a3b8" tick={{ fontSize: 11, fontWeight: 500 }} />
                          <YAxis stroke="#94a3b8" tick={{ fontSize: 11 }} />
                          <Tooltip 
                            content={({ active, payload }) => {
                              if (active && payload && payload.length) {
                                const item = payload[0].payload;
                                return (
                                  <div className="p-3 bg-slate-900/95 border border-slate-700 rounded-xl shadow-2xl text-xs space-y-1">
                                    <strong className="text-white block font-bold">{item.modal}</strong>
                                    <div className="text-amber-400 font-mono font-bold text-sm">
                                      {item.dias} dias médios
                                    </div>
                                    <div className="text-slate-400 text-[11px]">
                                      {item.obs}
                                    </div>
                                  </div>
                                );
                              }
                              return null;
                            }}
                          />
                          <Bar dataKey="dias" name="Lead Time Médio (Dias)" radius={[8, 8, 0, 0]}>
                            <Cell key="cell-rodov" fill="url(#gradRodoviario)" />
                            <Cell key="cell-marit" fill="url(#gradMaritimo)" />
                            <Cell key="cell-aereo" fill="url(#gradAereo)" />
                            <LabelList dataKey="dias" position="top" fill="#cbd5e1" fontSize={11} fontWeight={700} formatter={(v: number) => `${v} dias`} />
                          </Bar>
                        </BarChart>
                      </ResponsiveContainer>
                    </div>
                  </div>
                </div>

                {/* Comparativo de Lead Time por Via */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                  <div className="p-5 rounded-2xl border bg-slate-900/70 border-slate-800 space-y-2">
                    <div className="flex items-center gap-2 text-amber-400">
                      <Truck className="w-5 h-5" />
                      <h4 className="text-sm font-bold text-white">Via Rodoviária (Fronteiras Mercosul)</h4>
                    </div>
                    <p className="text-xs text-slate-400">São Borja, Uruguaiana, Foz do Iguaçu, Chuí</p>
                    <div className="text-2xl font-black text-amber-300 font-mono pt-2">~4.5 dias</div>
                    <span className="text-[11px] text-slate-400">Lead time médio porta a porta</span>
                  </div>

                  <div className="p-5 rounded-2xl border bg-slate-900/70 border-slate-800 space-y-2">
                    <div className="flex items-center gap-2 text-cyan-400">
                      <Ship className="w-5 h-5" />
                      <h4 className="text-sm font-bold text-white">Via Marítima (Santos, Manaus, SFS)</h4>
                    </div>
                    <p className="text-xs text-slate-400">Cargas conteinerizadas de longo curso</p>
                    <div className="text-2xl font-black text-cyan-300 font-mono pt-2">~18.2 dias</div>
                    <span className="text-[11px] text-slate-400">Lead time médio porta a porta</span>
                  </div>

                  <div className="p-5 rounded-2xl border bg-slate-900/70 border-slate-800 space-y-2">
                    <div className="flex items-center gap-2 text-indigo-400">
                      <Plane className="w-5 h-5" />
                      <h4 className="text-sm font-bold text-white">Via Aérea (Guarulhos, Viracopos)</h4>
                    </div>
                    <p className="text-xs text-slate-400">Cargas prioritárias e amostras</p>
                    <div className="text-2xl font-black text-indigo-300 font-mono pt-2">~2.8 dias</div>
                    <span className="text-[11px] text-slate-400">Lead time médio porta a porta</span>
                  </div>
                </div>
              </div>
            )}

            {/* ============================================================
             * ABA: PORTOS & FRONTEIRAS (COM GRÁFICOS VISUAIS)
             * ============================================================ */}
            {activeTab === "portos" && (
              <PortosEFronteirasView 
                distribuicaoPortos={currentAnalytics.distribuicaoPortos}
                processes={filteredProcessos}
              />
            )}

            {/* ============================================================
             * ABA: MODAIS & VOLUMES AVERBADOS
             * ============================================================ */}
            {activeTab === "modais-averbados" && (
              <div className="space-y-6">
                
                {/* Header da Aba */}
                <div className="p-5 rounded-2xl border shadow-xl" style={{background:'var(--bg-card)', borderColor:'var(--border-base)'}}>
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b" style={{borderColor:'var(--border-base)'}}>
                    <div>
                      <h3 className="text-base font-bold text-white flex items-center gap-2">
                        <Truck className="w-5 h-5 text-amber-400" />
                        <span>Gestão Multimodal & Volumes Averbados (Conhecimentos e Declarações)</span>
                      </h3>
                      <p className="text-xs text-slate-400">
                        Averbação e conformidade de documentos de transporte (CRT, BL, AWB, CE Mercante, MIC-DTA) e documentos aduaneiros (DI, DUIMP, LI, LPCO)
                      </p>
                    </div>
                    <div className="flex items-center gap-3">
                      <div className="text-right">
                        <span className="text-[10px] font-mono text-slate-400 uppercase block">Taxa de Averbação Global</span>
                        <span className="text-xl font-black text-emerald-400 font-mono">{metricasAverbacao.taxaConhecimento}%</span>
                      </div>
                    </div>
                  </div>

                  {/* 4 Grandes Cards de Modais */}
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 pt-4">
                    {metricasAverbacao.modais.map((m, idx) => (
                      <div key={idx} className="p-4 rounded-xl bg-slate-900/80 border border-slate-800 space-y-3 flex flex-col justify-between">
                        <div>
                          <div className="flex items-center justify-between">
                            <span className="text-xs font-bold text-white flex items-center gap-2">
                              {m.tipo === "Rodoviário" && <Truck className="w-5 h-5 text-amber-400" />}
                              {m.tipo === "Marítimo" && <Ship className="w-5 h-5 text-cyan-400" />}
                              {m.tipo === "Aéreo" && <Plane className="w-5 h-5 text-indigo-400" />}
                              {m.tipo !== "Rodoviário" && m.tipo !== "Marítimo" && m.tipo !== "Aéreo" && <Package className="w-5 h-5 text-slate-400" />}
                              <span>{m.tipo}</span>
                            </span>
                            <span className="text-xs font-mono font-bold text-slate-400">{m.percentual}% do volume</span>
                          </div>

                          <div className="mt-3 space-y-1">
                            <div className="text-3xl font-black font-mono text-white">
                              {formatNumberBr(m.total)}
                              <span className="text-xs font-normal text-slate-400 ml-1.5">processos</span>
                            </div>
                            <div className="text-xs text-emerald-400 font-mono font-bold">
                              {formatNumberBr(m.averbados)} conhecimentos averbados ({m.taxaAverbacao}%)
                            </div>
                          </div>

                          <div className="mt-3 pt-3 border-t border-slate-800/80 space-y-2 text-xs">
                            <div>
                              <span className="text-[10px] font-mono text-slate-400 block uppercase">Documento Padrão:</span>
                              <span className="text-slate-200 font-medium text-[11px]">{m.documentoPadrao}</span>
                            </div>
                            <div>
                              <span className="text-[10px] font-mono text-slate-400 block uppercase">Recintos / Portos:</span>
                              <span className="text-slate-300 text-[11px]">{m.recintos}</span>
                            </div>
                          </div>
                        </div>

                        <div className="pt-2 border-t border-slate-800 flex items-center justify-between text-xs font-mono">
                          <span className="text-slate-400">Lead time médio:</span>
                          <span className="text-amber-400 font-bold">{m.leadTimeMedio}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Tabela de Conformidade de Averbação e Cobertura Documental */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  
                  {/* Cobertura Documental Aduaneira */}
                  <div className="p-5 rounded-2xl border shadow-xl space-y-3" style={{background:'var(--bg-card)', borderColor:'var(--border-base)'}}>
                    <h3 className="text-sm font-bold text-white flex items-center gap-2">
                      <FileText className="w-4 h-4 text-blue-400" />
                      <span>Averbação de Documentos Aduaneiros & Fiscais</span>
                    </h3>
                    <p className="text-xs text-slate-400">Conformidade de registros perante a Receita Federal e Siscomex</p>

                    <div className="space-y-2.5 pt-1">
                      <div className="p-3 rounded-xl bg-slate-900/80 border border-slate-800 flex items-center justify-between text-xs">
                        <div>
                          <div className="font-bold text-white">Declaração de Importação (DI Tradicional)</div>
                          <div className="text-[10px] text-slate-400 font-mono">Registradas no Siscomex Web</div>
                        </div>
                        <div className="text-right">
                          <span className="text-base font-black font-mono text-white">{metricasAverbacao.comDi}</span>
                          <span className="text-[10px] text-slate-400 block font-mono">{((metricasAverbacao.comDi / (filteredProcessos.length || 1)) * 100).toFixed(1)}%</span>
                        </div>
                      </div>

                      <div className="p-3 rounded-xl bg-slate-900/80 border border-slate-800 flex items-center justify-between text-xs">
                        <div>
                          <div className="font-bold text-indigo-300">Nova DUIMP (Declaração Única de Importação)</div>
                          <div className="text-[10px] text-slate-400 font-mono">Portal Único Siscomex</div>
                        </div>
                        <div className="text-right">
                          <span className="text-base font-black font-mono text-indigo-300">{metricasAverbacao.comDuimp}</span>
                          <span className="text-[10px] text-slate-400 block font-mono">{((metricasAverbacao.comDuimp / (filteredProcessos.length || 1)) * 100).toFixed(1)}%</span>
                        </div>
                      </div>

                      <div className="p-3 rounded-xl bg-slate-900/80 border border-slate-800 flex items-center justify-between text-xs">
                        <div>
                          <div className="font-bold text-sky-300">Licença de Importação (LI)</div>
                          <div className="text-[10px] text-slate-400 font-mono">Anuências MAPA / Vigiagro / Anvisa</div>
                        </div>
                        <div className="text-right">
                          <span className="text-base font-black font-mono text-sky-300">{metricasAverbacao.comLi}</span>
                          <span className="text-[10px] text-slate-400 block font-mono">{metricasAverbacao.taxaLi}%</span>
                        </div>
                      </div>

                      <div className="p-3 rounded-xl bg-slate-900/80 border border-slate-800 flex items-center justify-between text-xs">
                        <div>
                          <div className="font-bold text-amber-300">Módulo LPCO (Licenças, Permissões, Certificados)</div>
                          <div className="text-[10px] text-slate-400 font-mono">Vinculados ao Portal Único</div>
                        </div>
                        <div className="text-right">
                          <span className="text-base font-black font-mono text-amber-300">{metricasAverbacao.comLpco}</span>
                          <span className="text-[10px] text-slate-400 block font-mono">{((metricasAverbacao.comLpco / (filteredProcessos.length || 1)) * 100).toFixed(1)}%</span>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Fluxo e Status de Averbação de Transporte */}
                  <div className="p-5 rounded-2xl border shadow-xl space-y-3" style={{background:'var(--bg-card)', borderColor:'var(--border-base)'}}>
                    <h3 className="text-sm font-bold text-white flex items-center gap-2">
                      <ShieldCheck className="w-4 h-4 text-emerald-400" />
                      <span>Status do Ciclo de Averbação e Desembaraço</span>
                    </h3>
                    <p className="text-xs text-slate-400">Acompanhamento do cumprimento das etapas fiscais obrigatórias</p>

                    <div className="space-y-3 pt-2 text-xs">
                      <div>
                        <div className="flex items-center justify-between mb-1 text-[11px] font-mono">
                          <span className="text-slate-300">Conhecimentos de Transporte Averbados (CRT/BL/AWB)</span>
                          <span className="text-emerald-400 font-bold">{metricasAverbacao.taxaConhecimento}%</span>
                        </div>
                        <div className="w-full bg-slate-950 rounded-full h-2 overflow-hidden">
                          <div className="bg-emerald-500 h-full rounded-full" style={{ width: `${metricasAverbacao.taxaConhecimento}%` }} />
                        </div>
                      </div>

                      <div>
                        <div className="flex items-center justify-between mb-1 text-[11px] font-mono">
                          <span className="text-slate-300">Declarações Registradas e Vinculadas (DI / DUIMP)</span>
                          <span className="text-blue-400 font-bold">100.0%</span>
                        </div>
                        <div className="w-full bg-slate-950 rounded-full h-2 overflow-hidden">
                          <div className="bg-blue-500 h-full rounded-full" style={{ width: `100%` }} />
                        </div>
                      </div>

                      <div>
                        <div className="flex items-center justify-between mb-1 text-[11px] font-mono">
                          <span className="text-slate-300">Processos Desembaraçados pela RFB</span>
                          <span className="text-amber-400 font-bold">{metricasAverbacao.taxaDesembaraco}%</span>
                        </div>
                        <div className="w-full bg-slate-950 rounded-full h-2 overflow-hidden">
                          <div className="bg-amber-500 h-full rounded-full" style={{ width: `${metricasAverbacao.taxaDesembaraco}%` }} />
                        </div>
                      </div>

                      <div>
                        <div className="flex items-center justify-between mb-1 text-[11px] font-mono">
                          <span className="text-slate-300">Saída Efetiva do Recinto Aduaneiro</span>
                          <span className="text-cyan-400 font-bold">{((metricasAverbacao.comSaida / (filteredProcessos.length || 1)) * 100).toFixed(1)}%</span>
                        </div>
                        <div className="w-full bg-slate-950 rounded-full h-2 overflow-hidden">
                          <div className="bg-cyan-500 h-full rounded-full" style={{ width: `${((metricasAverbacao.comSaida / (filteredProcessos.length || 1)) * 100).toFixed(1)}%` }} />
                        </div>
                      </div>
                    </div>

                    <div className="p-3 bg-slate-900/60 rounded-xl border border-slate-800 text-[11px] text-slate-300 mt-4 leading-relaxed">
                      💡 <strong>Regra de Averbação:</strong> No modal Rodoviário (Mercosul), a averbação ocorre com a emissão do CRT e MIC/DTA na fronteira. No Marítimo, via CE Mercante e BL no Porto. No Aéreo, via AWB registrado no Siscomex Mantra/CCT.
                    </div>
                  </div>

                </div>

              </div>
            )}

            {/* ============================================================
             * ABA: CANAIS RFB & ADUANA (PARAMETRIZAÇÃO)
             * ============================================================ */}
            {activeTab === "canais" && (
              <div className="space-y-6">
                
                {/* 4 Cards de Canais */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                  <div className="p-4 rounded-2xl bg-emerald-950/40 border border-emerald-800/60 space-y-2">
                    <span className="text-xs font-mono font-bold uppercase text-emerald-400">Canal Verde (RFB)</span>
                    <div className="text-3xl font-black font-mono text-white">{currentAnalytics.kpis.totalCanalVerde}</div>
                    <p className="text-xs text-slate-300">Desembaraço 100% automático no Siscomex sem intervenção humana</p>
                    <div className="pt-2 border-t border-emerald-900/60 text-[10px] font-mono text-emerald-400">
                      Taxa: {currentAnalytics.kpis.taxaCanalVerdePercent}% dos parametrizados
                    </div>
                  </div>

                  <div className="p-4 rounded-2xl bg-orange-950/40 border border-orange-800/60 space-y-2">
                    <span className="text-xs font-mono font-bold uppercase text-orange-400">Canal Laranja (RFB)</span>
                    <div className="text-3xl font-black font-mono text-white">{currentAnalytics.kpis.totalCanalAmarelo}</div>
                    <p className="text-xs text-slate-300">Conferência documental de faturas, packing list e certificados</p>
                    <div className="pt-2 border-t border-orange-900/60 text-[10px] font-mono text-orange-400">
                      Tempo médio: ~3 a 5 dias
                    </div>
                  </div>

                  <div className="p-4 rounded-2xl bg-rose-950/40 border border-rose-800/60 space-y-2">
                    <span className="text-xs font-mono font-bold uppercase text-rose-400">Canal Vermelho (RFB)</span>
                    <div className="text-3xl font-black font-mono text-white">{currentAnalytics.kpis.totalCanalVermelho}</div>
                    <p className="text-xs text-slate-300">Conferência física da mercadoria no recinto e documental integral</p>
                    <div className="pt-2 border-t border-rose-900/60 text-[10px] font-mono text-rose-400">
                      Apenas 2 ocorrências no histórico
                    </div>
                  </div>

                  <div className="p-4 rounded-2xl bg-slate-900/60 border border-slate-700/60 space-y-2">
                    <span className="text-xs font-mono font-bold uppercase text-slate-400">Cinza / Não Parametrizado</span>
                    <div className="text-3xl font-black font-mono text-white">
                      {currentAnalytics.distribuicaoCanais.find(c => c.canal.includes("Cinza"))?.quantidade || 0}
                    </div>
                    <p className="text-xs text-slate-300">Processos em trânsito internacional aguardando registro de DI</p>
                    <div className="pt-2 border-t border-slate-800 text-[10px] font-mono text-slate-400">
                      Aguardando parametrização aduaneira
                    </div>
                  </div>
                </div>

                {/* Gráficos e Detalhes da Parametrização */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  
                  {/* Gráfico Donut de Canais */}
                  <div className="p-5 rounded-2xl border shadow-xl flex flex-col justify-between" style={{background:'var(--bg-card)', borderColor:'var(--border-base)'}}>
                    <div className="pb-3 border-b" style={{borderColor:'var(--border-base)'}}>
                      <h3 className="text-sm font-bold text-white flex items-center gap-2">
                        <ShieldCheck className="w-4 h-4 text-emerald-400" />
                        <span>Distribuição Percentual de Canais da Receita Federal</span>
                      </h3>
                      <p className="text-xs text-slate-400">Distribuição entre canais Verde, Laranja, Vermelho e Cinza</p>
                    </div>

                    <div className="h-64 w-full relative flex items-center justify-center my-2">
                      <ResponsiveContainer width="100%" height="100%">
                        <PieChart>
                          <ChartGradients />
                          <Pie
                            data={currentAnalytics.distribuicaoCanais}
                            dataKey="quantidade"
                            nameKey="canal"
                            cx="50%"
                            cy="50%"
                            innerRadius={65}
                            outerRadius={95}
                            paddingAngle={3}
                            cornerRadius={6}
                          >
                            {currentAnalytics.distribuicaoCanais.map((entry, index) => (
                              <Cell 
                                key={`cell-canal-${index}`} 
                                fill={getCanalGradientId(entry.canal)} 
                                stroke="#0f172a" 
                                strokeWidth={2} 
                              />
                            ))}
                          </Pie>
                          <Tooltip content={<CustomGlassTooltip />} />
                        </PieChart>
                      </ResponsiveContainer>
                      <div className="absolute inset-0 m-auto flex flex-col items-center justify-center pointer-events-none text-center">
                        <span className="text-3xl font-black text-emerald-400 font-mono tracking-tight drop-shadow-sm">
                          {currentAnalytics.kpis.taxaCanalVerdePercent}%
                        </span>
                        <span className="text-[10px] text-slate-300 font-bold uppercase tracking-wider font-mono">Canal Verde</span>
                      </div>
                    </div>

                    <div className="space-y-2 pt-2 border-t border-slate-800 text-xs">
                      {currentAnalytics.distribuicaoCanais.filter(c => c.quantidade > 0).map((c, i) => {
                        const corSolida = getCanalColor(c.canal);
                        return (
                          <div key={i} className="flex items-center justify-between text-xs">
                            <span className="flex items-center gap-2 text-slate-300">
                              <span className="w-2.5 h-2.5 rounded-full shrink-0 shadow-sm" style={{ backgroundColor: corSolida }} />
                              <span>{c.canal}</span>
                            </span>
                            <span className="font-mono text-slate-200">
                              <strong>{formatNumberBr(c.quantidade)}</strong> ({c.percentual}%)
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* Tabela de Critérios de Parametrização */}
                  <div className="p-5 rounded-2xl border shadow-xl space-y-4" style={{background:'var(--bg-card)', borderColor:'var(--border-base)'}}>
                    <div className="pb-3 border-b" style={{borderColor:'var(--border-base)'}}>
                      <h3 className="text-sm font-bold text-white flex items-center gap-2">
                        <Activity className="w-4 h-4 text-cyan-400" />
                        <span>Critérios de Seleção & Desembaraço RFB</span>
                      </h3>
                      <p className="text-xs text-slate-400">Parâmetros de risco fiscal, histórico de conformidade e tratamento aduaneiro</p>
                    </div>

                    <div className="space-y-3 text-xs">
                      <div className="p-3 rounded-xl bg-slate-900/80 border border-slate-800 space-y-1">
                        <div className="flex items-center justify-between font-bold text-emerald-400">
                          <span>Canal Verde (Desembaraço Imediato)</span>
                          <span className="font-mono">1 a 2 dias</span>
                        </div>
                        <p className="text-[11px] text-slate-300 leading-relaxed">
                          Concedido automaticamente para empresas com alto índice de conformidade fiscal e produtos padronizados (como Leite em Pó e Sebo Bovino via fronteira rodoviária). A mercadoria é liberada sem conferência documental ou física.
                        </p>
                      </div>

                      <div className="p-3 rounded-xl bg-slate-900/80 border border-slate-800 space-y-1">
                        <div className="flex items-center justify-between font-bold text-orange-400">
                          <span>Canal Laranja (Conferência Documental)</span>
                          <span className="font-mono">3 a 7 dias</span>
                        </div>
                        <p className="text-[11px] text-slate-300 leading-relaxed">
                          O auditor fiscal da Receita Federal confere a consistência dos dados da DI/DUIMP contra a fatura comercial, conhecimento de carga e certidões de origem/análise fitossanitária.
                        </p>
                      </div>

                      <div className="p-3 rounded-xl bg-slate-900/80 border border-slate-800 space-y-1">
                        <div className="flex items-center justify-between font-bold text-rose-400">
                          <span>Canal Vermelho (Conferência Física + Documental)</span>
                          <span className="font-mono">7 a 15 dias</span>
                        </div>
                        <p className="text-[11px] text-slate-300 leading-relaxed">
                          Além da conferência documental, é realizada a desova e vistoria física da carga no recinto aduaneiro para conferência de quantidade, peso e integridade das embalagens.
                        </p>
                      </div>

                      <div className="p-3 rounded-xl bg-slate-900/80 border border-slate-800 space-y-1">
                        <div className="flex items-center justify-between font-bold text-slate-400">
                          <span>Canal Cinza (Procedimento Especial RFB)</span>
                          <span className="font-mono">Sob Instrução</span>
                        </div>
                        <p className="text-[11px] text-slate-300 leading-relaxed">
                          Exame documental, verificação física da mercadoria e instauração de procedimento de valoração aduaneira ou controle de fraude fiscal.
                        </p>
                      </div>

                      <div className="p-3 rounded-xl bg-slate-900/80 border border-slate-800 space-y-1">
                        <div className="flex items-center justify-between font-bold text-indigo-400">
                          <span>Migração Portal Único (DUIMP)</span>
                          <span className="font-mono">Fluxo Contínuo</span>
                        </div>
                        <p className="text-[11px] text-slate-300 leading-relaxed">
                          A Savoy e a Pibernat já realizam operações via Nova DUIMP com Catálogo de Produtos e integração com LPCO, reduzindo o tempo de desembaraço em até 40%.
                        </p>
                      </div>
                    </div>
                  </div>

                </div>

              </div>
            )}

            {/* ============================================================
             * ABA: PRODUTOS & FORNECEDORES
             * ============================================================ */}
            {activeTab === "produtos" && (
              <div className="space-y-6">
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  {/* Lista de Produtos */}
                  <div className="p-5 rounded-2xl border shadow-xl" style={{background:'var(--bg-card)', borderColor:'var(--border-base)'}}>
                    <h3 className="text-sm font-bold text-white mb-3 flex items-center gap-2">
                      <Package className="w-4 h-4 text-emerald-400" />
                      <span>Ranking de Mercadorias Importadas</span>
                    </h3>
                    <div className="space-y-2">
                      {currentAnalytics.distribuicaoProdutos.map((p, idx) => (
                        <div key={idx} className="p-3 rounded-xl bg-slate-900/80 border border-slate-800 flex items-center justify-between text-xs">
                          <span className="font-bold text-slate-200">{p.produto}</span>
                          <span className="font-mono text-cyan-300 font-bold">
                            {p.quantidade} processos ({p.percentual}%)
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Lista de Fabricantes */}
                  <div className="p-5 rounded-2xl border shadow-xl" style={{background:'var(--bg-card)', borderColor:'var(--border-base)'}}>
                    <h3 className="text-sm font-bold text-white mb-3 flex items-center gap-2">
                      <Building2 className="w-4 h-4 text-indigo-400" />
                      <span>Principais Produtores / Fabricantes no Exterior</span>
                    </h3>
                    <div className="space-y-2">
                      {currentAnalytics.distribuicaoFabricantes.map((f, idx) => (
                        <div key={idx} className="p-3 rounded-xl bg-slate-900/80 border border-slate-800 flex items-center justify-between text-xs">
                          <span className="font-bold text-slate-200">{f.fabricante}</span>
                          <span className="font-mono text-indigo-300 font-bold">
                            {f.quantidade} processos ({f.percentual}%)
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* ============================================================
             * TABELA COMPLETA DE PROCESSOS (Presente em todas as páginas analíticas)
             * ============================================================ */}
            {(activeTab === "processos" || activeTab === "visao-geral" || activeTab === "lead-time" || activeTab === "modais-averbados" || activeTab === "canais" || activeTab === "portos" || activeTab === "produtos") && (
              <div className="rounded-2xl border shadow-xl overflow-hidden mt-6" style={{background:'var(--bg-card)', borderColor:'var(--border-base)'}}>
                {/* Header da Tabela */}
                <div className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b" style={{borderColor:'var(--border-base)'}}>
                  <div>
                    <h3 className="text-base font-bold text-white flex items-center gap-2">
                      <Layers className="w-4 h-4 text-amber-400" />
                      <span>{getTableTitleForTab()}</span>
                    </h3>
                    <p className="text-xs text-slate-400">
                      {getTableDescForTab()}
                    </p>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => {
                        const csvHeader = "Processo;PO Savoy;Via;Porto;Mercadoria;Canal;Documento;Registro DI;Desembaraco;Lead Time;Status\n";
                        const csvRows = filteredProcessos.slice(0, 500).map(p => 
                          `"${p.numeroProcesso}";"${p.refCliente || ''}";"${p.viaTransporte || ''}";"${p.portoFronteira || ''}";"${(p.produto || '').replace(/"/g, '')}";"${p.canalRfb || ''}";"${p.diNumero || ''}";"${p.dataRegistroDi || ''}";"${p.dataDesembaraco || ''}";${p.leadTimeTotalDias || 0};"${p.statusAduaneiro || ''}"`
                        ).join("\n");
                        const blob = new Blob([csvHeader + csvRows], { type: "text/csv;charset=utf-8;" });
                        const url = URL.createObjectURL(blob);
                        const a = document.createElement("a");
                        a.href = url;
                        a.download = `processos_savoy_${activeTab}_${new Date().toISOString().slice(0, 10)}.csv`;
                        a.click();
                      }}
                      className="px-3 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-slate-300 hover:text-white border border-slate-700 text-xs font-bold transition flex items-center gap-1.5"
                    >
                      <Download className="w-3.5 h-3.5 text-amber-400" />
                      <span>Exportar CSV</span>
                    </button>
                    <span className="text-xs font-mono text-slate-400 bg-slate-900 px-3 py-1 rounded-lg border border-slate-800">
                      Exibindo <strong className="text-white">{paginatedProcessos.length}</strong> de <strong className="text-white">{filteredProcessos.length}</strong>
                    </span>
                  </div>
                </div>

                {/* Tabela Responsiva */}
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs border-collapse">
                    <thead>
                      <tr className="border-b font-mono text-[11px] uppercase tracking-wider text-slate-400" style={{borderColor:'var(--border-base)', background:'var(--bg-card-alt)'}}>
                        <th className="py-3 px-3.5">Processo Pibernat</th>
                        <th className="py-3 px-3.5">PO Savoy / Ref.</th>
                        <th className="py-3 px-3.5">Via</th>
                        <th className="py-3 px-3.5">Porto / Recinto</th>
                        <th className="py-3 px-3.5">Mercadoria</th>
                        <th className="py-3 px-3.5">Canal RFB</th>
                        <th className="py-3 px-3.5">Documento</th>
                        <th className="py-3 px-3.5">Registro DI</th>
                        <th className="py-3 px-3.5">Desembaraço</th>
                        <th className="py-3 px-3.5">Saída Recinto</th>
                        <th className="py-3 px-3.5">Lead Time</th>
                        <th className="py-3 px-3.5">Status</th>
                        <th className="py-3 px-3.5 text-center">Ações</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800/60 font-sans">
                      {paginatedProcessos.length === 0 ? (
                        <tr>
                          <td colSpan={13} className="py-12 text-center text-slate-400 font-mono text-xs">
                            Nenhum processo encontrado com os filtros selecionados.
                          </td>
                        </tr>
                      ) : (
                        paginatedProcessos.map((p) => (
                          <tr
                            key={p.id}
                            onClick={() => setSelectedProcess(p)}
                            className="hover:bg-slate-800/40 cursor-pointer transition-colors group"
                          >
                            <td className="py-3 px-3.5 font-mono font-bold text-white group-hover:text-blue-400 transition-colors">
                              {p.numeroProcesso}
                            </td>
                            <td className="py-3 px-3.5 font-mono text-amber-300 font-bold">
                              <div>{p.refCliente || p.refCliente || "-"}</div>
                              {p.farolStatus && (
                                <span className={`inline-flex items-center gap-1 text-[9px] font-mono px-1.5 py-0.5 rounded border font-bold mt-0.5 ${
                                  p.farolStatus === 'no_prazo' ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30' :
                                  p.farolStatus === 'atencao' ? 'bg-amber-500/20 text-amber-300 border-amber-500/30' :
                                  p.farolStatus === 'atrasado' ? 'bg-rose-500/20 text-rose-300 border-rose-500/30' :
                                  'bg-blue-500/20 text-blue-300 border-blue-500/30'
                                }`}>
                                  Farol: {p.farolStatus}
                                </span>
                              )}
                            </td>
                            <td className="py-3 px-3.5">
                              <span className="inline-flex items-center gap-1 text-[11px] font-mono text-slate-300">
                                {p.viaTransporte === 'Marítimo' ? <Ship className="w-3.5 h-3.5 text-cyan-400" /> :
                                 p.viaTransporte === 'Aéreo' ? <Plane className="w-3.5 h-3.5 text-indigo-400" /> :
                                 <Truck className="w-3.5 h-3.5 text-amber-400" />}
                                <span>{p.viaTransporte}</span>
                              </span>
                            </td>
                            <td className="py-3 px-3.5 text-slate-300 font-medium max-w-[160px] truncate" title={p.portoFronteira}>
                              {p.portoFronteira}
                            </td>
                            <td className="py-3 px-3.5 text-slate-200 font-medium max-w-[180px] truncate" title={p.produto}>
                              {p.produto}
                            </td>
                            <td className="py-3 px-3.5">
                              <span className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded border ${
                                p.canalRfb === 'VERDE' ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40' :
                                p.canalRfb === 'AMARELO' || p.canalRfb === 'LARANJA' ? 'bg-orange-500/20 text-orange-300 border-orange-500/40' :
                                p.canalRfb === 'VERMELHO' ? 'bg-rose-500/20 text-rose-300 border-rose-500/40' :
                                p.canalRfb === 'CINZA' ? 'bg-slate-700/50 text-slate-300 border-slate-600' :
                                'bg-slate-800/80 text-slate-400 border-slate-700'
                              }`}>
                                {p.canalRfb === 'AMARELO' ? 'LARANJA' : p.canalRfb}
                              </span>
                            </td>
                            <td className="py-3 px-3.5 font-mono text-[11px] text-slate-300">
                              <span className="text-slate-400">{p.tipoDocumento}: </span>
                              {p.diNumero || "-"}
                            </td>
                            <td className="py-3 px-3.5 font-mono text-[11px] text-slate-400">
                              {p.dataRegistroDi ? formatDatePtBr(p.dataRegistroDi) : "-"}
                            </td>
                            <td className="py-3 px-3.5 font-mono text-[11px] text-slate-300">
                              {p.dataDesembaraco ? formatDatePtBr(p.dataDesembaraco) : "-"}
                            </td>
                            <td className="py-3 px-3.5 font-mono text-[11px] text-slate-400">
                              {p.dataSaidaRecinto ? formatDatePtBr(p.dataSaidaRecinto) : "-"}
                            </td>
                            <td className="py-3 px-3.5 font-mono text-[11px] font-bold text-emerald-400">
                              {p.leadTimeTotalDias !== undefined ? `${p.leadTimeTotalDias}d` : "-"}
                            </td>
                            <td className="py-3 px-3.5">
                              <span className={`text-[10px] font-mono px-2 py-0.5 rounded border whitespace-nowrap block ${
                                p.statusGeral === 'Concluído (Saída Recinto)' ? 'bg-emerald-950 text-emerald-300 border-emerald-800/60' :
                                p.statusGeral === 'Liberado / Desembaraçado' ? 'bg-cyan-950 text-cyan-300 border-cyan-800/60' :
                                p.statusGeral === 'Em Análise RFB' ? 'bg-amber-950 text-amber-300 border-amber-800/60' :
                                'bg-blue-950 text-blue-300 border-blue-800/60'
                              }`}>
                                {p.statusGeral}
                              </span>
                              {p.parecerOperacional && (
                                <span className="text-[10px] text-slate-400 block truncate max-w-[140px] mt-0.5" title={p.parecerOperacional}>
                                  💬 {p.parecerOperacional}
                                </span>
                              )}
                            </td>
                            <td className="py-3 px-3.5 text-center">
                              <button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setSelectedProcess(p);
                                }}
                                className="p-1.5 rounded-lg bg-slate-900 border border-slate-700 text-slate-300 hover:text-white hover:border-blue-500 transition-all"
                                title="Ver Ficha Detalhada"
                              >
                                <Eye className="w-3.5 h-3.5" />
                              </button>
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>

                {/* Controles de Paginação */}
                <PaginationControls
                  currentPage={currentPage}
                  totalPages={totalPages}
                  totalItems={filteredProcessos.length}
                  itemsPerPage={itemsPerPage}
                  onPageChange={setCurrentPage}
                  onItemsPerPageChange={setItemsPerPage}
                  colorScheme="blue"
                  language={currentLang}
                />
              </div>
            )}
          </>
        )}

      </main>

        {/* Rodapé */}
        <footer className="border-t mt-8 py-5 text-[11px] text-slate-500" style={{borderColor:'var(--border-base)'}}>
          <div className="max-w-[1600px] mx-auto px-4 sm:px-6 flex flex-col sm:flex-row items-center justify-between gap-2">
            <span>© 2026 Pibernat Logística · Savoy Indústria de Cosméticos S.A.</span>
            <span className="flex items-center gap-1.5 text-amber-400/90">
              <span className="w-1.5 h-1.5 rounded-full bg-amber-400" />
              Portal de Importação Savoy
            </span>
          </div>
        </footer>
      </div>

      {/* Ficha do Processo */}
      {selectedProcess && (
        <ProcessDetailModal
          process={selectedProcess}
          onClose={() => setSelectedProcess(null)}
          language={currentLang}
        />
      )}
    </div>
  );
}
