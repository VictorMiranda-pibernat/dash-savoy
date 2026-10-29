import React, { useState, useMemo } from "react";
import { 
  Box, 
  Search, 
  Filter, 
  Download, 
  Clock, 
  AlertTriangle, 
  CheckCircle2, 
  ShieldAlert, 
  Ship, 
  Plane, 
  Truck, 
  MapPin, 
  Eye, 
  X, 
  HelpCircle,
  TrendingUp,
  DollarSign,
  Building2,
  Calendar
} from "lucide-react";
import type { SavoyProcessItem } from "../types";
import { formatDatePtBr, formatNumberBr } from "../utils";
import { Language, getTranslation } from "../i18n";
import { 
  ResponsiveContainer, 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  Tooltip, 
  CartesianGrid, 
  Cell, 
  PieChart, 
  Pie, 
  Legend 
} from "recharts";

interface ArmazenagemViewProps {
  processes: SavoyProcessItem[];
  onSelectProcess?: (process: SavoyProcessItem) => void;
  language?: Language;
}

export function ArmazenagemView({
  processes,
  onSelectProcess,
  language = "pt"
}: ArmazenagemViewProps) {
  const t = getTranslation(language);

  // Estados de Filtros
  const [busca, setBusca] = useState<string>("");
  const [filtroPeriodo, setFiltroPeriodo] = useState<string>("TODOS");
  const [filtroModal, setFiltroModal] = useState<string>("TODOS");
  const [filtroPorto, setFiltroPorto] = useState<string>("TODOS");
  const [filtroRisco, setFiltroRisco] = useState<string>("TODOS");

  // Estatísticas de Armazenagem
  const stats = useMemo(() => {
    // Processos com presença de carga ou data de chegada registrada
    const comCarga = processes.filter(p => (p.diasArmazenagem && p.diasArmazenagem > 0) || p.dataChegada);
    
    // Períodos
    const p1 = processes.filter(p => (p.periodoArmazenagem || "").includes("1º") || (p.riscoArmazenagem === "normal" && (p.diasArmazenagem || 0) > 0)).length;
    const p2 = processes.filter(p => (p.periodoArmazenagem || "").includes("2º") || p.riscoArmazenagem === "alerta").length;
    const p3 = processes.filter(p => (p.periodoArmazenagem || "").includes("3º") || p.riscoArmazenagem === "critico").length;
    
    // Média de dias de armazenagem
    const procsWithDays = processes.filter(p => (p.diasArmazenagem || 0) > 0);
    const mediaDias = procsWithDays.length > 0 
      ? Math.round(procsWithDays.reduce((acc, p) => acc + (p.diasArmazenagem || 0), 0) / procsWithDays.length)
      : 0;

    // Contêineres com demurrage
    const containersTotal = processes.reduce((acc, p) => acc + (p.containers?.length || 0), 0);
    const demurrageTotal = processes.reduce((acc, p) => acc + (p.containers?.filter(c => c.isDemurrage)?.length || 0), 0);

    return {
      totalEmRecinto: comCarga.length,
      periodo1: p1,
      periodo2: p2,
      periodo3: p3,
      mediaDias,
      containersTotal,
      demurrageTotal
    };
  }, [processes]);

  // Lista de Portos / Recintos únicos
  const portosList = useMemo(() => {
    const s = new Set<string>();
    processes.forEach(p => {
      if (p.portoFronteira) s.add(p.portoFronteira);
    });
    return Array.from(s).sort();
  }, [processes]);

  // Filtragem dos Processos
  const filteredProcesses = useMemo(() => {
    return processes.filter(p => {
      // Busca texto
      if (busca) {
        const b = busca.toLowerCase();
        const match = 
          (p.numeroProcesso || "").toLowerCase().includes(b) ||
          (p.refCliente || "").toLowerCase().includes(b) ||
          (p.diNumero || "").toLowerCase().includes(b) ||
          (p.portoFronteira || "").toLowerCase().includes(b) ||
          (p.exportador || "").toLowerCase().includes(b) ||
          (p.produto || "").toLowerCase().includes(b);
        if (!match) return false;
      }

      // Período
      if (filtroPeriodo !== "TODOS") {
        if (filtroPeriodo === "1" && !(p.periodoArmazenagem || "").includes("1º")) return false;
        if (filtroPeriodo === "2" && !(p.periodoArmazenagem || "").includes("2º")) return false;
        if (filtroPeriodo === "3" && !(p.periodoArmazenagem || "").includes("3º")) return false;
      }

      // Modal
      if (filtroModal !== "TODOS") {
        if (p.viaTransporte !== filtroModal) return false;
      }

      // Porto
      if (filtroPorto !== "TODOS") {
        if (p.portoFronteira !== filtroPorto) return false;
      }

      // Risco
      if (filtroRisco !== "TODOS") {
        if (p.riscoArmazenagem !== filtroRisco) return false;
      }

      return true;
    });
  }, [processes, busca, filtroPeriodo, filtroModal, filtroPorto, filtroRisco]);

  // Dados para Gráfico de Distribuição por Período
  const chartPeriodosData = useMemo(() => {
    return [
      { name: "1º Período (Franquia)", value: stats.periodo1, color: "#10b981", desc: "Dentro do período livre sem custo extra" },
      { name: "2º Período (Atenção)", value: stats.periodo2, color: "#f59e0b", desc: "Acréscimo tarifário contratual ativo" },
      { name: "3º+ Período (Crítico)", value: stats.periodo3, color: "#ef4444", desc: "Alto risco financeiro diário" }
    ];
  }, [stats]);

  // Dados para Gráfico por Modal
  const chartModaisData = useMemo(() => {
    const map: Record<string, { total: number; diasSum: number; p1: number; p2: number; p3: number }> = {};
    processes.forEach(p => {
      const m = p.viaTransporte || "Marítimo";
      if (!map[m]) map[m] = { total: 0, diasSum: 0, p1: 0, p2: 0, p3: 0 };
      map[m].total += 1;
      map[m].diasSum += (p.diasArmazenagem || 0);
      if ((p.periodoArmazenagem || "").includes("1º")) map[m].p1 += 1;
      if ((p.periodoArmazenagem || "").includes("2º")) map[m].p2 += 1;
      if ((p.periodoArmazenagem || "").includes("3º")) map[m].p3 += 1;
    });

    return Object.entries(map).map(([modal, item]) => ({
      modal,
      mediaDias: item.total > 0 ? Math.round(item.diasSum / item.total) : 0,
      periodo1: item.p1,
      periodo2: item.p2,
      periodo3: item.p3
    }));
  }, [processes]);

  // Badge do Período
  const getPeriodoBadge = (periodo?: string, risco?: string) => {
    const p = periodo || "";
    if (p.includes("1º") || risco === "normal") {
      return {
        label: p || "1º Período",
        bg: "bg-emerald-500/10 text-emerald-400 border-emerald-500/30",
        dot: "bg-emerald-400"
      };
    }
    if (p.includes("2º") || risco === "alerta") {
      return {
        label: p || "2º Período",
        bg: "bg-amber-500/10 text-amber-400 border-amber-500/30",
        dot: "bg-amber-400"
      };
    }
    if (p.includes("3º") || risco === "critico") {
      return {
        label: p || "3º+ Período",
        bg: "bg-rose-500/10 text-rose-400 border-rose-500/30",
        dot: "bg-rose-400"
      };
    }
    return {
      label: p || "Não Iniciada",
      bg: "bg-slate-800 text-slate-400 border-slate-700",
      dot: "bg-slate-500"
    };
  };

  return (
    <div className="space-y-6">
      {/* CABEÇALHO DEDICADO DA ARMAZENAGEM */}
      <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-2xl relative overflow-hidden">
        <div className="absolute top-0 right-0 w-96 h-96 bg-amber-500/5 rounded-full blur-3xl -mr-20 -mt-20 pointer-events-none" />
        
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 relative z-10">
          <div>
            <div className="flex items-center gap-2 mb-1.5">
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold tracking-wider uppercase bg-amber-500/10 text-amber-400 border border-amber-500/20">
                Aba ARMAZENAGEM • Matriz Oficial Savoy
              </span>
              <span className="text-slate-500 text-xs">•</span>
              <span className="text-slate-400 text-xs font-medium">Controle de Custos e Recintos Alfandegados</span>
            </div>
            <h1 className="text-2xl font-black text-white tracking-tight flex items-center gap-2.5">
              <Box className="w-6 h-6 text-amber-400" />
              Gestão de Armazenagem & Prazos de Recinto
            </h1>
            <p className="text-sm text-slate-400 mt-1 max-w-3xl">
              Rastreamento rigoroso dos períodos de estadia de carga nos terminais portuários e aeroportuários (Santos, Viracopos, Paranaguá, Guarulhos). Monitoramento de virada de período e prevenção de sobrecustos contratuais da Savoy.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => {
                const csvHeader = "Processo;PO Savoy;Modal;Recinto;Dias Armazenagem;Período;Risco;Status Aduaneiro;Canal\n";
                const csvRows = filteredProcesses.slice(0, 500).map(p => 
                  `"${p.numeroProcesso}";"${p.refCliente}";"${p.viaTransporte}";"${p.portoFronteira}";${p.diasArmazenagem || 0};"${p.periodoArmazenagem || ''}";"${p.riscoArmazenagem || ''}";"${p.statusAduaneiro}";"${p.canalRfb}"`
                ).join("\n");
                const blob = new Blob([csvHeader + csvRows], { type: "text/csv;charset=utf-8;" });
                const url = URL.createObjectURL(blob);
                const a = document.createElement("a");
                a.href = url;
                a.download = `relatorio_armazenagem_savoy_${new Date().toISOString().slice(0, 10)}.csv`;
                a.click();
              }}
              className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-bold text-slate-200 border border-slate-700 flex items-center gap-2 transition"
            >
              <Download className="w-3.5 h-3.5 text-amber-400" />
              Exportar CSV
            </button>
          </div>
        </div>

        {/* CARDS DE KPI DE ARMAZENAGEM */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 mt-6">
          <div className="p-4 rounded-2xl bg-slate-950/70 border border-slate-800/80">
            <div className="flex items-center justify-between text-slate-400 text-xs mb-1 font-mono">
              <span>TOTAL MONITORADO</span>
              <Box className="w-4 h-4 text-slate-500" />
            </div>
            <div className="text-2xl font-black text-white">{formatNumberBr(stats.totalEmRecinto)}</div>
            <div className="text-[11px] text-slate-500 mt-1">Cargas com data em recinto</div>
          </div>

          <div className="p-4 rounded-2xl bg-emerald-950/20 border border-emerald-500/20">
            <div className="flex items-center justify-between text-emerald-400 text-xs mb-1 font-mono">
              <span>1º PERÍODO (LIVRE)</span>
              <span className="w-2 h-2 rounded-full bg-emerald-400" />
            </div>
            <div className="text-2xl font-black text-emerald-400">{formatNumberBr(stats.periodo1)}</div>
            <div className="text-[11px] text-emerald-500/80 mt-1">Franquia contratual</div>
          </div>

          <div className="p-4 rounded-2xl bg-amber-950/20 border border-amber-500/20">
            <div className="flex items-center justify-between text-amber-400 text-xs mb-1 font-mono">
              <span>2º PERÍODO (ATENÇÃO)</span>
              <span className="w-2 h-2 rounded-full bg-amber-400" />
            </div>
            <div className="text-2xl font-black text-amber-400">{formatNumberBr(stats.periodo2)}</div>
            <div className="text-[11px] text-amber-500/80 mt-1">Custo extra ativado</div>
          </div>

          <div className="p-4 rounded-2xl bg-rose-950/20 border border-rose-500/20">
            <div className="flex items-center justify-between text-rose-400 text-xs mb-1 font-mono">
              <span>3º+ PERÍODO (CRÍTICO)</span>
              <span className="w-2 h-2 rounded-full bg-rose-400" />
            </div>
            <div className="text-2xl font-black text-rose-400">{formatNumberBr(stats.periodo3)}</div>
            <div className="text-[11px] text-rose-500/80 mt-1">Estouro tarifário severo</div>
          </div>

          <div className="p-4 rounded-2xl bg-slate-950/70 border border-slate-800/80">
            <div className="flex items-center justify-between text-slate-400 text-xs mb-1 font-mono">
              <span>MÉDIA EM RECINTO</span>
              <Clock className="w-4 h-4 text-amber-400" />
            </div>
            <div className="text-2xl font-black text-white">{stats.mediaDias} <span className="text-sm font-normal text-slate-400">dias</span></div>
            <div className="text-[11px] text-slate-500 mt-1">Tempo de estadia média</div>
          </div>

          <div className="p-4 rounded-2xl bg-slate-950/70 border border-slate-800/80">
            <div className="flex items-center justify-between text-slate-400 text-xs mb-1 font-mono">
              <span>CONTÊINERES</span>
              <Ship className="w-4 h-4 text-cyan-400" />
            </div>
            <div className="text-2xl font-black text-white">
              {stats.containersTotal}
              {stats.demurrageTotal > 0 && (
                <span className="text-xs font-bold text-rose-400 ml-2">({stats.demurrageTotal} risco)</span>
              )}
            </div>
            <div className="text-[11px] text-slate-500 mt-1">Devolução sob controle</div>
          </div>
        </div>
      </div>

      {/* PAINEL DE REGRAS OFICIAIS SAVOY (MATRIZ DA PLANILHA EXCEL) */}
      <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-xl">
        <h3 className="text-sm font-bold text-slate-200 uppercase tracking-wider mb-4 flex items-center gap-2">
          <Building2 className="w-4 h-4 text-amber-400" />
          Matriz de Parâmetros de Armazenagem por Modal & Recinto (Planilha Savoy)
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="p-4 rounded-2xl bg-slate-950 border border-slate-800 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="font-bold text-white flex items-center gap-2">
                  <Ship className="w-4 h-4 text-blue-400" /> Marítimo FCL
                </span>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-blue-500/10 text-blue-300 border border-blue-500/20">
                  Full Container
                </span>
              </div>
              <p className="text-xs text-slate-400 mb-3">Santos, Paranaguá, Itajaí, Rio Grande</p>
              <div className="space-y-1.5 text-xs font-mono">
                <div className="flex justify-between py-1 border-b border-slate-800/50">
                  <span className="text-emerald-400">1º Período:</span>
                  <span className="text-slate-200 font-bold">Até 15 dias corridos</span>
                </div>
                <div className="flex justify-between py-1 border-b border-slate-800/50">
                  <span className="text-amber-400">2º Período:</span>
                  <span className="text-slate-200 font-bold">16 a 30 dias</span>
                </div>
                <div className="flex justify-between py-1">
                  <span className="text-rose-400">3º+ Período:</span>
                  <span className="text-slate-200 font-bold">&gt; 30 dias (Crítico)</span>
                </div>
              </div>
            </div>
            <div className="mt-3 pt-2 border-t border-slate-800/60 text-[11px] text-slate-500">
              Taxa de progressão diária adicional
            </div>
          </div>

          <div className="p-4 rounded-2xl bg-slate-950 border border-slate-800 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="font-bold text-white flex items-center gap-2">
                  <Box className="w-4 h-4 text-cyan-400" /> Marítimo LCL
                </span>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-cyan-500/10 text-cyan-300 border border-cyan-500/20">
                  Carga Fracionada
                </span>
              </div>
              <p className="text-xs text-slate-400 mb-3">Desconsolidação em EADI / Terminal</p>
              <div className="space-y-1.5 text-xs font-mono">
                <div className="flex justify-between py-1 border-b border-slate-800/50">
                  <span className="text-emerald-400">1º Período:</span>
                  <span className="text-slate-200 font-bold">Até 7 dias corridos</span>
                </div>
                <div className="flex justify-between py-1 border-b border-slate-800/50">
                  <span className="text-amber-400">2º Período:</span>
                  <span className="text-slate-200 font-bold">8 a 14 dias</span>
                </div>
                <div className="flex justify-between py-1">
                  <span className="text-rose-400">3º+ Período:</span>
                  <span className="text-slate-200 font-bold">&gt; 14 dias (Crítico)</span>
                </div>
              </div>
            </div>
            <div className="mt-3 pt-2 border-t border-slate-800/60 text-[11px] text-slate-500">
              Calculado sobre peso cubado ou valor CIF
            </div>
          </div>

          <div className="p-4 rounded-2xl bg-slate-950 border border-slate-800 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="font-bold text-white flex items-center gap-2">
                  <Plane className="w-4 h-4 text-violet-400" /> Aéreo Geral
                </span>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-violet-500/10 text-violet-300 border border-violet-500/20">
                  TECA / Aeroportos
                </span>
              </div>
              <p className="text-xs text-slate-400 mb-3">Viracopos (VCP), Guarulhos (GRU)</p>
              <div className="space-y-1.5 text-xs font-mono">
                <div className="flex justify-between py-1 border-b border-slate-800/50">
                  <span className="text-emerald-400">1º Período:</span>
                  <span className="text-slate-200 font-bold">Até 2 dias corridos</span>
                </div>
                <div className="flex justify-between py-1 border-b border-slate-800/50">
                  <span className="text-amber-400">2º Período:</span>
                  <span className="text-slate-200 font-bold">3 a 5 dias</span>
                </div>
                <div className="flex justify-between py-1">
                  <span className="text-rose-400">3º+ Período:</span>
                  <span className="text-slate-200 font-bold">&gt; 5 dias (Crítico)</span>
                </div>
              </div>
            </div>
            <div className="mt-3 pt-2 border-t border-slate-800/60 text-[11px] text-slate-500">
              Tarifa TECA concessionada (diária progressiva)
            </div>
          </div>

          <div className="p-4 rounded-2xl bg-slate-950 border border-slate-800 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="font-bold text-white flex items-center gap-2">
                  <Truck className="w-4 h-4 text-emerald-400" /> Rodoviário
                </span>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-300 border border-emerald-500/20">
                  Fronteira Seca
                </span>
              </div>
              <p className="text-xs text-slate-400 mb-3">Uruguaiana, Foz do Iguaçu, Dionísio Cerqueira</p>
              <div className="space-y-1.5 text-xs font-mono">
                <div className="flex justify-between py-1 border-b border-slate-800/50">
                  <span className="text-emerald-400">1º Período:</span>
                  <span className="text-slate-200 font-bold">Até 6 horas (0,25d)</span>
                </div>
                <div className="flex justify-between py-1 border-b border-slate-800/50">
                  <span className="text-amber-400">2º Período:</span>
                  <span className="text-slate-200 font-bold">6h a 24h</span>
                </div>
                <div className="flex justify-between py-1">
                  <span className="text-rose-400">3º+ Período:</span>
                  <span className="text-slate-200 font-bold">&gt; 24h (Crítico)</span>
                </div>
              </div>
            </div>
            <div className="mt-3 pt-2 border-t border-slate-800/60 text-[11px] text-slate-500">
              Estadia de caminhão / pátio alfandegado
            </div>
          </div>
        </div>
      </div>

      {/* GRÁFICOS DE ARMAZENAGEM */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Gráfico 1: Distribuição por Período */}
        <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-xl">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-sm font-bold text-white">Distribuição por Período Tarifário</h3>
              <p className="text-xs text-slate-400">Percentual e volume de cargas por faixa de risco</p>
            </div>
            <TrendingUp className="w-4 h-4 text-amber-400" />
          </div>

          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartPeriodosData} layout="vertical" margin={{ top: 10, right: 30, left: 20, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#334155" horizontal={false} />
                <XAxis type="number" stroke="#94a3b8" tick={{ fontSize: 11 }} />
                <YAxis dataKey="name" type="category" stroke="#94a3b8" tick={{ fontSize: 11 }} width={140} />
                <Tooltip
                  contentStyle={{ backgroundColor: "#0f172a", borderColor: "#334155", borderRadius: "0.75rem", color: "#fff" }}
                  formatter={(val: any) => [`${val} processos`, "Volume"]}
                />
                <Bar dataKey="value" radius={[0, 8, 8, 0]}>
                  {chartPeriodosData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Gráfico 2: Média de Dias por Modal */}
        <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-xl">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-sm font-bold text-white">Média de Permanência por Modal (Dias)</h3>
              <p className="text-xs text-slate-400">Tempo médio em recinto alfandegado até liberação</p>
            </div>
            <Clock className="w-4 h-4 text-cyan-400" />
          </div>

          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartModaisData} margin={{ top: 10, right: 30, left: 10, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#334155" vertical={false} />
                <XAxis dataKey="modal" stroke="#94a3b8" tick={{ fontSize: 11 }} />
                <YAxis stroke="#94a3b8" tick={{ fontSize: 11 }} />
                <Tooltip
                  contentStyle={{ backgroundColor: "#0f172a", borderColor: "#334155", borderRadius: "0.75rem", color: "#fff" }}
                  formatter={(val: any) => [`${val} dias`, "Média em Recinto"]}
                />
                <Bar dataKey="mediaDias" fill="#38bdf8" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* FILTROS DA TABELA DE ARMAZENAGEM */}
      <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-xl">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-4">
          <div>
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <Box className="w-4 h-4 text-amber-400" />
              Controle Individual de Processos em Armazenagem ({filteredProcesses.length})
            </h3>
            <p className="text-xs text-slate-400">Consulte o status de período, dias decorridos e previsão de estouro</p>
          </div>

          {(busca || filtroPeriodo !== "TODOS" || filtroModal !== "TODOS" || filtroPorto !== "TODOS" || filtroRisco !== "TODOS") && (
            <button
              onClick={() => {
                setBusca("");
                setFiltroPeriodo("TODOS");
                setFiltroModal("TODOS");
                setFiltroPorto("TODOS");
                setFiltroRisco("TODOS");
              }}
              className="text-xs text-amber-400 hover:text-amber-300 flex items-center gap-1 font-bold"
            >
              <X className="w-3.5 h-3.5" /> Limpar Filtros
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-5 gap-3">
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Buscar processo, PO, recinto..."
              value={busca}
              onChange={(e) => setBusca(e.target.value)}
              className="w-full pl-9 pr-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-amber-500"
            />
          </div>

          <div>
            <select
              value={filtroPeriodo}
              onChange={(e) => setFiltroPeriodo(e.target.value)}
              className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs text-slate-300 focus:outline-none focus:border-amber-500"
            >
              <option value="TODOS">Período: Todos</option>
              <option value="1">🟢 1º Período (Franquia)</option>
              <option value="2">🟡 2º Período (Atenção)</option>
              <option value="3">🔴 3º+ Período (Crítico)</option>
            </select>
          </div>

          <div>
            <select
              value={filtroModal}
              onChange={(e) => setFiltroModal(e.target.value)}
              className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs text-slate-300 focus:outline-none focus:border-amber-500"
            >
              <option value="TODOS">Modal: Todos</option>
              <option value="Marítimo">Marítimo</option>
              <option value="Aéreo">Aéreo</option>
              <option value="Rodoviário">Rodoviário</option>
            </select>
          </div>

          <div>
            <select
              value={filtroPorto}
              onChange={(e) => setFiltroPorto(e.target.value)}
              className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs text-slate-300 focus:outline-none focus:border-amber-500"
            >
              <option value="TODOS">Recinto / Porto: Todos</option>
              {portosList.map(p => (
                <option key={p} value={p}>{p}</option>
              ))}
            </select>
          </div>

          <div>
            <select
              value={filtroRisco}
              onChange={(e) => setFiltroRisco(e.target.value)}
              className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs text-slate-300 focus:outline-none focus:border-amber-500"
            >
              <option value="TODOS">Risco de Custo: Todos</option>
              <option value="normal">Normal (Sem Custo Extra)</option>
              <option value="alerta">Alerta (Virada Iminente / 2º Período)</option>
              <option value="critico">Crítico (Alto Sobrecusto Ativo)</option>
            </select>
          </div>
        </div>

        {/* TABELA DE DADOS DE ARMAZENAGEM */}
        <div className="overflow-x-auto mt-4 rounded-2xl border border-slate-800">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-slate-950 text-slate-400 text-[11px] uppercase tracking-wider border-b border-slate-800 font-mono">
                <th className="py-3 px-4">Período Atual</th>
                <th className="py-3 px-4">Dias em Recinto</th>
                <th className="py-3 px-4">Processo Pibernat</th>
                <th className="py-3 px-4">PO Savoy</th>
                <th className="py-3 px-4">Modal</th>
                <th className="py-3 px-4">Porto / Recinto Alfandegado</th>
                <th className="py-3 px-4">Data Chegada</th>
                <th className="py-3 px-4">Status Aduaneiro</th>
                <th className="py-3 px-4">Canal</th>
                <th className="py-3 px-4">Contêineres</th>
                <th className="py-3 px-4 text-right">Ação</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800">
              {filteredProcesses.slice(0, 100).map((proc) => {
                const badge = getPeriodoBadge(proc.periodoArmazenagem, proc.riscoArmazenagem);
                const hasDemurrage = proc.containers?.some(c => c.isDemurrage);
                const dias = proc.diasArmazenagem || 0;

                return (
                  <tr
                    key={proc.id}
                    className="hover:bg-slate-800/40 transition cursor-pointer"
                    onClick={() => onSelectProcess && onSelectProcess(proc)}
                  >
                    <td className="py-3 px-4 whitespace-nowrap">
                      <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-bold border ${badge.bg}`}>
                        <span className={`w-1.5 h-1.5 rounded-full ${badge.dot}`} />
                        {badge.label}
                      </span>
                    </td>

                    <td className="py-3 px-4 whitespace-nowrap">
                      <div className="flex items-center gap-2">
                        <span className="font-mono font-bold text-white text-sm">
                          {dias}
                        </span>
                        <span className="text-[10px] text-slate-400">dias</span>
                        {dias > 15 && (
                          <span className="px-1.5 py-0.5 rounded text-[9px] font-bold bg-amber-500/20 text-amber-300 border border-amber-500/30">
                            Atenção
                          </span>
                        )}
                      </div>
                    </td>

                    <td className="py-3 px-4 font-mono font-bold text-white whitespace-nowrap">
                      {proc.numeroProcesso}
                      {proc.documentId && (
                        <span className="block text-[10px] text-slate-500 font-normal">
                          BPM #{proc.documentId}
                        </span>
                      )}
                    </td>

                    <td className="py-3 px-4 font-mono font-bold text-amber-300 whitespace-nowrap">
                      {proc.refCliente || "-"}
                    </td>

                    <td className="py-3 px-4 whitespace-nowrap">
                      <span className="text-slate-300 font-bold block">{proc.viaTransporte}</span>
                    </td>

                    <td className="py-3 px-4 max-w-xs">
                      <span className="font-bold text-slate-200 block truncate" title={proc.portoFronteira}>
                        {proc.portoFronteira}
                      </span>
                    </td>

                    <td className="py-3 px-4 whitespace-nowrap font-mono text-slate-300">
                      {proc.dataChegada ? formatDatePtBr(proc.dataChegada) : "-"}
                    </td>

                    <td className="py-3 px-4 whitespace-nowrap">
                      <span className="font-bold text-slate-300 block">{proc.statusAduaneiro}</span>
                      <span className="text-[10px] text-slate-500 block">
                        DI: {proc.diNumero || "Pendente"}
                      </span>
                    </td>

                    <td className="py-3 px-4 whitespace-nowrap">
                      <span className="px-2 py-0.5 rounded text-[10px] font-bold border border-slate-700 bg-slate-950 text-slate-300">
                        {proc.canalRfb}
                      </span>
                    </td>

                    <td className="py-3 px-4 whitespace-nowrap">
                      {proc.containers && proc.containers.length > 0 ? (
                        <div className="flex items-center gap-1">
                          <span className="font-mono text-slate-300">{proc.containers.length} cntr</span>
                          {hasDemurrage && (
                            <span className="px-1.5 py-0.2 rounded text-[9px] font-bold bg-rose-500/20 text-rose-300 border border-rose-500/30">
                              ⚠️ Demurrage
                            </span>
                          )}
                        </div>
                      ) : (
                        <span className="text-slate-600">-</span>
                      )}
                    </td>

                    <td className="py-3 px-4 text-right whitespace-nowrap">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          if (onSelectProcess) onSelectProcess(proc);
                        }}
                        className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-amber-500 hover:text-slate-950 text-slate-200 font-bold text-xs transition flex items-center gap-1 ml-auto"
                      >
                        <Eye className="w-3.5 h-3.5" /> Ficha
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
