import React, { useState, useMemo } from "react";
import { 
  ClipboardList, 
  Search, 
  Filter, 
  Download, 
  CheckCircle2, 
  Clock, 
  AlertTriangle, 
  MapPin, 
  Building2, 
  FileText, 
  Eye, 
  RefreshCw,
  ExternalLink,
  ShieldCheck,
  Truck,
  Ship,
  Plane,
  X,
  Target,
  TrendingUp,
  AlertCircle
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
  Legend
} from "recharts";

interface FollowOperacionalViewProps {
  processes: SavoyProcessItem[];
  onSelectProcess?: (process: SavoyProcessItem) => void;
  language?: Language;
}

export function FollowOperacionalView({
  processes,
  onSelectProcess,
  language = "pt"
}: FollowOperacionalViewProps) {
  const t = getTranslation(language);

  // Estados de Filtro
  const [busca, setBusca] = useState<string>("");
  const [filtroFarol, setFiltroFarol] = useState<string>("TODOS");
  const [filtroCanal, setFiltroCanal] = useState<string>("TODOS");
  const [filtroModal, setFiltroModal] = useState<string>("TODOS");
  const [filtroFase, setFiltroFase] = useState<string>("TODOS");
  const [filtroPorto, setFiltroPorto] = useState<string>("TODOS");

  // Estatísticas Rápidas do Farol & SLA
  const stats = useMemo(() => {
    const noPrazo = processes.filter(p => p.farolStatus === "no_prazo").length;
    const atencao = processes.filter(p => p.farolStatus === "atencao").length;
    const atrasado = processes.filter(p => p.farolStatus === "atrasado").length;
    const concluidos = processes.filter(p => p.farolStatus === "concluido").length;
    
    // Média de dias úteis em andamento
    const ativos = processes.filter(p => p.farolStatus !== "concluido");
    const totalDiasUteis = ativos.reduce((acc, p) => acc + (p.farolDiasUteis || 0), 0);
    const mediaDiasUteis = ativos.length > 0 ? (totalDiasUteis / ativos.length).toFixed(1) : "0.0";

    // % Aderência ao SLA
    const totalMonitoradoAtivo = noPrazo + atencao + atrasado;
    const taxaAderenciaSla = totalMonitoradoAtivo > 0 
      ? ((noPrazo / totalMonitoradoAtivo) * 100).toFixed(1) 
      : "100.0";

    return { 
      noPrazo, 
      atencao, 
      atrasado, 
      concluidos, 
      totalMonitoradoAtivo,
      mediaDiasUteis, 
      taxaAderenciaSla 
    };
  }, [processes]);

  // Opções Dinâmicas para Dropdowns
  const options = useMemo(() => {
    const portos = new Set<string>();
    const canais = new Set<string>();
    const fases = new Set<string>();

    processes.forEach(p => {
      if (p.portoFronteira) portos.add(p.portoFronteira);
      if (p.canalRfb) canais.add(p.canalRfb);
      if (p.faseSavoy) fases.add(p.faseSavoy);
    });

    return {
      portos: Array.from(portos).sort(),
      canais: Array.from(canais).sort(),
      fases: Array.from(fases).sort()
    };
  }, [processes]);

  // Filtragem dos Processos
  const filteredProcesses = useMemo(() => {
    return processes.filter(p => {
      if (busca) {
        const b = busca.toLowerCase();
        const match = 
          (p.numeroProcesso || "").toLowerCase().includes(b) ||
          (p.refCliente || "").toLowerCase().includes(b) ||
          (p.diNumero || "").toLowerCase().includes(b) ||
          (p.exportador || "").toLowerCase().includes(b) ||
          (p.produto || "").toLowerCase().includes(b) ||
          (p.faseSavoy || "").toLowerCase().includes(b) ||
          (p.etapaSlaAtual || "").toLowerCase().includes(b) ||
          (p.portoFronteira || "").toLowerCase().includes(b);
        if (!match) return false;
      }

      if (filtroFarol !== "TODOS") {
        if (p.farolStatus !== filtroFarol) return false;
      }

      if (filtroCanal !== "TODOS") {
        if (p.canalRfb !== filtroCanal) return false;
      }

      if (filtroModal !== "TODOS") {
        if (p.viaTransporte !== filtroModal) return false;
      }

      if (filtroFase !== "TODOS") {
        if (p.faseSavoy !== filtroFase) return false;
      }

      if (filtroPorto !== "TODOS") {
        if (p.portoFronteira !== filtroPorto) return false;
      }

      return true;
    });
  }, [processes, busca, filtroFarol, filtroCanal, filtroModal, filtroFase, filtroPorto]);

  // Gráfico 1: Processos por Etapa Operacional e Semáforo
  const chartEtapasData = useMemo(() => {
    const etapasOrder = [
      "Prontidão",
      "Pré Alerta",
      "Gestão Aduaneira",
      "Entrega da Carga",
      "Conclusão"
    ];

    const map: Record<string, { no_prazo: number; atencao: number; atrasado: number }> = {};
    etapasOrder.forEach(e => {
      map[e] = { no_prazo: 0, atencao: 0, atrasado: 0 };
    });

    processes.forEach(p => {
      const f = p.faseSavoy || "Prontidão";
      if (!map[f]) {
        map[f] = { no_prazo: 0, atencao: 0, atrasado: 0 };
      }
      if (p.farolStatus === "no_prazo") map[f].no_prazo += 1;
      else if (p.farolStatus === "atencao") map[f].atencao += 1;
      else if (p.farolStatus === "atrasado") map[f].atrasado += 1;
    });

    return Object.entries(map).map(([fase, item]) => ({
      fase,
      "No Prazo": item.no_prazo,
      "Atenção": item.atencao,
      "Atrasado": item.atrasado,
      total: item.no_prazo + item.atencao + item.atrasado
    })).filter(i => i.total > 0);
  }, [processes]);

  // Gráfico 2: Dias Úteis Médios por Modal
  const chartModaisSlaData = useMemo(() => {
    const map: Record<string, { total: number; diasUteisSum: number }> = {};
    processes.filter(p => p.farolStatus !== "concluido").forEach(p => {
      const m = p.viaTransporte || "Marítimo";
      if (!map[m]) map[m] = { total: 0, diasUteisSum: 0 };
      map[m].total += 1;
      map[m].diasUteisSum += (p.farolDiasUteis || 0);
    });

    return Object.entries(map).map(([modal, item]) => ({
      modal,
      mediaDiasUteis: item.total > 0 ? Number((item.diasUteisSum / item.total).toFixed(1)) : 0,
      metaSla: modal === "Aéreo" ? 2.0 : modal === "Rodoviário" ? 1.0 : 3.0
    }));
  }, [processes]);

  // Estilos de Pílula do Farol
  const getFarolPill = (status: string) => {
    switch (status) {
      case "no_prazo":
        return {
          bg: "bg-emerald-500/10 text-emerald-400 border-emerald-500/30",
          dot: "bg-emerald-400",
          label: "🟢 No Prazo"
        };
      case "atencao":
        return {
          bg: "bg-amber-500/10 text-amber-400 border-amber-500/30",
          dot: "bg-amber-400",
          label: "🟡 Atenção (Próx. Limite)"
        };
      case "atrasado":
        return {
          bg: "bg-rose-500/10 text-rose-400 border-rose-500/30",
          dot: "bg-rose-400",
          label: "🔴 Atrasado (SLA Estourado)"
        };
      case "concluido":
      default:
        return {
          bg: "bg-slate-800 text-slate-400 border-slate-700",
          dot: "bg-slate-500",
          label: "🔵 Concluído"
        };
    }
  };

  const getCanalPill = (canal: string) => {
    switch (canal?.toUpperCase()) {
      case "VERDE":
        return "bg-emerald-500/10 text-emerald-400 border-emerald-500/30";
      case "AMARELO":
        return "bg-amber-500/10 text-amber-400 border-amber-500/30";
      case "VERMELHO":
        return "bg-rose-500/10 text-rose-400 border-rose-500/30";
      case "CINZA":
        return "bg-slate-500/10 text-slate-300 border-slate-500/30";
      default:
        return "bg-slate-800 text-slate-400 border-slate-700";
    }
  };

  return (
    <div className="space-y-6">
      {/* CABEÇALHO DEDICADO DO FAROL OPERACIONAL SAVOY (SLA) */}
      <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-2xl relative overflow-hidden">
        <div className="absolute top-0 right-0 w-96 h-96 bg-emerald-500/5 rounded-full blur-3xl -mr-20 -mt-20 pointer-events-none" />
        
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 relative z-10">
          <div>
            <div className="flex items-center gap-2 mb-1.5">
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold tracking-wider uppercase bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                Aba SLA • 39 Regras Operacionais Savoy
              </span>
              <span className="text-slate-500 text-xs">•</span>
              <span className="text-slate-400 text-xs font-medium">Controle de Dias Úteis & Semáforo de Desembaraço</span>
            </div>
            <h1 className="text-2xl font-black text-white tracking-tight flex items-center gap-2.5">
              <ClipboardList className="w-6 h-6 text-amber-400" />
              Farol Operacional & Controle de SLA Savoy
            </h1>
            <p className="text-sm text-slate-400 mt-1 max-w-3xl">
              Monitoramento em tempo real do cumprimento dos acordos de nível de serviço (SLA) da Savoy por etapa: prontidão, coleta, pré-alerta, presença de carga, registro de DI e desembaraço aduaneiro calculados em <strong>dias úteis operacionais</strong>.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => {
                const csvHeader = "Processo;PO Savoy;Fase Savoy;Etapa SLA;Dias Uteis;Status Farol;Modal;Porto;Canal\n";
                const csvRows = filteredProcesses.slice(0, 500).map(p => 
                  `"${p.numeroProcesso}";"${p.refCliente}";"${p.faseSavoy || ''}";"${p.etapaSlaAtual || ''}";${p.farolDiasUteis || 0};"${p.farolStatus}";"${p.viaTransporte}";"${p.portoFronteira}";"${p.canalRfb}"`
                ).join("\n");
                const blob = new Blob([csvHeader + csvRows], { type: "text/csv;charset=utf-8;" });
                const url = URL.createObjectURL(blob);
                const a = document.createElement("a");
                a.href = url;
                a.download = `farol_sla_savoy_${new Date().toISOString().slice(0, 10)}.csv`;
                a.click();
              }}
              className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-bold text-slate-200 border border-slate-700 flex items-center gap-2 transition"
            >
              <Download className="w-3.5 h-3.5 text-amber-400" />
              Exportar CSV
            </button>
          </div>
        </div>

        {/* CARDS DE KPI DE SLA & DIAS ÚTEIS */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 mt-6">
          <div className="p-4 rounded-2xl bg-emerald-950/20 border border-emerald-500/20">
            <div className="flex items-center justify-between text-emerald-400 text-xs mb-1 font-mono">
              <span>FAROL VERDE</span>
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 shadow-sm shadow-emerald-500/50" />
            </div>
            <div className="text-2xl font-black text-emerald-400">{formatNumberBr(stats.noPrazo)}</div>
            <div className="text-[11px] text-emerald-500/80 mt-1">No prazo acordado Savoy</div>
          </div>

          <div className="p-4 rounded-2xl bg-amber-950/20 border border-amber-500/20">
            <div className="flex items-center justify-between text-amber-400 text-xs mb-1 font-mono">
              <span>FAROL AMARELO</span>
              <span className="w-2.5 h-2.5 rounded-full bg-amber-400 shadow-sm shadow-amber-500/50" />
            </div>
            <div className="text-2xl font-black text-amber-400">{formatNumberBr(stats.atencao)}</div>
            <div className="text-[11px] text-amber-500/80 mt-1">Próximo do limite de SLA</div>
          </div>

          <div className="p-4 rounded-2xl bg-rose-950/20 border border-rose-500/20">
            <div className="flex items-center justify-between text-rose-400 text-xs mb-1 font-mono">
              <span>FAROL VERMELHO</span>
              <span className="w-2.5 h-2.5 rounded-full bg-rose-400 shadow-sm shadow-rose-500/50" />
            </div>
            <div className="text-2xl font-black text-rose-400">{formatNumberBr(stats.atrasado)}</div>
            <div className="text-[11px] text-rose-500/80 mt-1">Atraso ou SLA estourado</div>
          </div>

          <div className="p-4 rounded-2xl bg-slate-950/70 border border-slate-800/80">
            <div className="flex items-center justify-between text-slate-400 text-xs mb-1 font-mono">
              <span>MÉDIA DIAS ÚTEIS</span>
              <Clock className="w-4 h-4 text-amber-400" />
            </div>
            <div className="text-2xl font-black text-white">{stats.mediaDiasUteis} <span className="text-sm font-normal text-slate-400">d.u.</span></div>
            <div className="text-[11px] text-slate-500 mt-1">Nas etapas em andamento</div>
          </div>

          <div className="p-4 rounded-2xl bg-slate-950/70 border border-slate-800/80">
            <div className="flex items-center justify-between text-slate-400 text-xs mb-1 font-mono">
              <span>ADERÊNCIA AO SLA</span>
              <Target className="w-4 h-4 text-cyan-400" />
            </div>
            <div className="text-2xl font-black text-cyan-400">{stats.taxaAderenciaSla}%</div>
            <div className="text-[11px] text-slate-500 mt-1">Processos ativos no prazo</div>
          </div>

          <div className="p-4 rounded-2xl bg-slate-950/70 border border-slate-800/80">
            <div className="flex items-center justify-between text-slate-400 text-xs mb-1 font-mono">
              <span>CONCLUÍDOS</span>
              <CheckCircle2 className="w-4 h-4 text-blue-400" />
            </div>
            <div className="text-2xl font-black text-white">{formatNumberBr(stats.concluidos)}</div>
            <div className="text-[11px] text-slate-500 mt-1">Histórico desembaraçado</div>
          </div>
        </div>
      </div>

      {/* GRÁFICOS DO FAROL OPERACIONAL */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Gráfico 1: Gargalos por Etapa Savoy */}
        <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-xl">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-sm font-bold text-white">Gargalos Operacionais por Fase Savoy</h3>
              <p className="text-xs text-slate-400">Distribuição de processos no prazo, em atenção e atrasados</p>
            </div>
            <TrendingUp className="w-4 h-4 text-amber-400" />
          </div>

          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartEtapasData} margin={{ top: 10, right: 30, left: 10, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#334155" vertical={false} />
                <XAxis dataKey="fase" stroke="#94a3b8" tick={{ fontSize: 11 }} />
                <YAxis stroke="#94a3b8" tick={{ fontSize: 11 }} />
                <Tooltip
                  contentStyle={{ backgroundColor: "#0f172a", borderColor: "#334155", borderRadius: "0.75rem", color: "#fff" }}
                />
                <Legend wrapperStyle={{ fontSize: "11px", paddingTop: "10px" }} />
                <Bar dataKey="No Prazo" stackId="a" fill="#10b981" radius={[0, 0, 0, 0]} />
                <Bar dataKey="Atenção" stackId="a" fill="#f59e0b" radius={[0, 0, 0, 0]} />
                <Bar dataKey="Atrasado" stackId="a" fill="#ef4444" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Gráfico 2: Dias Úteis Médios por Modal vs Meta Savoy */}
        <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-xl">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-sm font-bold text-white">Média de Dias Úteis por Modal vs Meta de SLA</h3>
              <p className="text-xs text-slate-400">Tempo de execução real em dias úteis comparado à meta contratual</p>
            </div>
            <Clock className="w-4 h-4 text-emerald-400" />
          </div>

          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartModaisSlaData} margin={{ top: 10, right: 30, left: 10, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#334155" vertical={false} />
                <XAxis dataKey="modal" stroke="#94a3b8" tick={{ fontSize: 11 }} />
                <YAxis stroke="#94a3b8" tick={{ fontSize: 11 }} />
                <Tooltip
                  contentStyle={{ backgroundColor: "#0f172a", borderColor: "#334155", borderRadius: "0.75rem", color: "#fff" }}
                  formatter={(val: any, name: string) => [`${val} d.u.`, name]}
                />
                <Legend wrapperStyle={{ fontSize: "11px", paddingTop: "10px" }} />
                <Bar dataKey="mediaDiasUteis" name="Média Dias Úteis Real" fill="#38bdf8" radius={[8, 8, 0, 0]} />
                <Bar dataKey="metaSla" name="Meta de SLA (Planilha)" fill="#f59e0b" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* FILTROS E TABELA DO FAROL OPERACIONAL SAVOY */}
      <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-xl">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-4">
          <div>
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <ClipboardList className="w-4 h-4 text-amber-400" />
              Lista de Processos Monitorados no Farol Operacional ({filteredProcesses.length})
            </h3>
            <p className="text-xs text-slate-400">Acompanhamento de semáforo, etapa de SLA e contagem de dias úteis</p>
          </div>

          {(busca || filtroFarol !== "TODOS" || filtroCanal !== "TODOS" || filtroModal !== "TODOS" || filtroFase !== "TODOS" || filtroPorto !== "TODOS") && (
            <button
              onClick={() => {
                setBusca("");
                setFiltroFarol("TODOS");
                setFiltroCanal("TODOS");
                setFiltroModal("TODOS");
                setFiltroFase("TODOS");
                setFiltroPorto("TODOS");
              }}
              className="text-xs text-amber-400 hover:text-amber-300 flex items-center gap-1 font-bold"
            >
              <X className="w-3.5 h-3.5" /> Limpar Filtros
            </button>
          )}
        </div>

        {/* BARRA DE FILTROS */}
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-6 gap-3">
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Buscar processo, PO, etapa..."
              value={busca}
              onChange={(e) => setBusca(e.target.value)}
              className="w-full pl-9 pr-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-amber-500"
            />
          </div>

          <div>
            <select
              value={filtroFarol}
              onChange={(e) => setFiltroFarol(e.target.value)}
              className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs text-slate-300 focus:outline-none focus:border-amber-500"
            >
              <option value="TODOS">Farol: Todos os Status</option>
              <option value="no_prazo">🟢 No Prazo</option>
              <option value="atencao">🟡 Atenção</option>
              <option value="atrasado">🔴 Atrasado</option>
              <option value="concluido">🔵 Concluído</option>
            </select>
          </div>

          <div>
            <select
              value={filtroFase}
              onChange={(e) => setFiltroFase(e.target.value)}
              className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs text-slate-300 focus:outline-none focus:border-amber-500"
            >
              <option value="TODOS">Fase Savoy: Todas</option>
              {options.fases.map(f => (
                <option key={f} value={f}>{f}</option>
              ))}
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
              <option value="Rodoviário">Rodoviário</option>
              <option value="Aéreo">Aéreo</option>
            </select>
          </div>

          <div>
            <select
              value={filtroCanal}
              onChange={(e) => setFiltroCanal(e.target.value)}
              className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs text-slate-300 focus:outline-none focus:border-amber-500"
            >
              <option value="TODOS">Canal RFB: Todos</option>
              {options.canais.map(c => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </div>

          <div>
            <select
              value={filtroPorto}
              onChange={(e) => setFiltroPorto(e.target.value)}
              className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs text-slate-300 focus:outline-none focus:border-amber-500"
            >
              <option value="TODOS">Recinto / Porto: Todos</option>
              {options.portos.map(p => (
                <option key={p} value={p}>{p}</option>
              ))}
            </select>
          </div>
        </div>

        {/* TABELA DO FAROL OPERACIONAL COM DIAS ÚTEIS */}
        <div className="overflow-x-auto mt-4 rounded-2xl border border-slate-800">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-slate-950 text-slate-400 text-[11px] uppercase tracking-wider border-b border-slate-800 font-mono">
                <th className="py-3 px-4">Farol</th>
                <th className="py-3 px-4">Dias Úteis</th>
                <th className="py-3 px-4">Processo Pibernat</th>
                <th className="py-3 px-4">PO Savoy</th>
                <th className="py-3 px-4">Fase Savoy</th>
                <th className="py-3 px-4">Etapa SLA Atual</th>
                <th className="py-3 px-4">Modal</th>
                <th className="py-3 px-4">Recinto / URF</th>
                <th className="py-3 px-4">Status Aduaneiro</th>
                <th className="py-3 px-4">Canal</th>
                <th className="py-3 px-4 text-right">Ação</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800">
              {filteredProcesses.slice(0, 100).map((proc) => {
                const farolPill = getFarolPill(proc.farolStatus);
                const du = proc.farolDiasUteis || 0;

                return (
                  <tr
                    key={proc.id}
                    className="hover:bg-slate-800/40 transition cursor-pointer"
                    onClick={() => onSelectProcess && onSelectProcess(proc)}
                  >
                    <td className="py-3 px-4 whitespace-nowrap">
                      <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-bold border ${farolPill.bg}`}>
                        <span className={`w-1.5 h-1.5 rounded-full ${farolPill.dot}`} />
                        {farolPill.label}
                      </span>
                    </td>

                    <td className="py-3 px-4 whitespace-nowrap">
                      <div className="flex items-center gap-1.5">
                        <span className="font-mono font-bold text-white text-sm">
                          {du}
                        </span>
                        <span className="text-[10px] text-slate-400">d.u.</span>
                        {du > 5 && (
                          <span className="px-1.5 py-0.5 rounded text-[9px] font-bold bg-rose-500/20 text-rose-300 border border-rose-500/30">
                            Atraso
                          </span>
                        )}
                        {du > 2 && du <= 5 && (
                          <span className="px-1.5 py-0.5 rounded text-[9px] font-bold bg-amber-500/20 text-amber-300 border border-amber-500/30">
                            Alerta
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
                      <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-slate-800 text-slate-300 border border-slate-700">
                        {proc.faseSavoy || "Prontidão"}
                      </span>
                    </td>

                    <td className="py-3 px-4 max-w-xs">
                      <span className="font-bold text-slate-200 block truncate" title={proc.etapaSlaAtual}>
                        {proc.etapaSlaAtual || "Acompanhamento"}
                      </span>
                    </td>

                    <td className="py-3 px-4 whitespace-nowrap">
                      <span className="text-slate-300 font-bold block">{proc.viaTransporte}</span>
                    </td>

                    <td className="py-3 px-4 max-w-xs">
                      <span className="text-slate-300 block truncate" title={proc.portoFronteira}>
                        {proc.portoFronteira}
                      </span>
                    </td>

                    <td className="py-3 px-4 whitespace-nowrap">
                      <span className="font-bold text-slate-300 block">{proc.statusAduaneiro}</span>
                      <span className="text-[10px] text-slate-500 block">
                        DI: {proc.diNumero || "Pendente"}
                      </span>
                    </td>

                    <td className="py-3 px-4 whitespace-nowrap">
                      <span className={`px-2 py-0.5 rounded text-[10px] font-bold border ${getCanalPill(proc.canalRfb)}`}>
                        {proc.canalRfb}
                      </span>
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
