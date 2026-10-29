import React, { useState, useMemo } from "react";
import { 
  ClipboardList, 
  Search, 
  Download, 
  CheckCircle2, 
  Clock, 
  AlertTriangle, 
  Eye, 
  X,
  Target,
  TrendingUp,
  Activity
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

  // Estatísticas do Farol & SLA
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

  // Opções para Dropdowns
  const options = useMemo(() => {
    const canais = new Set<string>();
    const fases = new Set<string>();

    processes.forEach(p => {
      if (p.canalRfb) canais.add(p.canalRfb);
      if (p.faseSavoy) fases.add(p.faseSavoy);
    });

    return {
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
          (p.etapaSlaAtual || "").toLowerCase().includes(b);
        if (!match) return false;
      }

      if (filtroFarol !== "TODOS" && p.farolStatus !== filtroFarol) return false;
      if (filtroCanal !== "TODOS" && p.canalRfb !== filtroCanal) return false;
      if (filtroModal !== "TODOS" && p.viaTransporte !== filtroModal) return false;
      if (filtroFase !== "TODOS" && p.faseSavoy !== filtroFase) return false;

      return true;
    });
  }, [processes, busca, filtroFarol, filtroCanal, filtroModal, filtroFase]);

  // Gráfico 1: Processos por Etapa Operacional
  const chartEtapasData = useMemo(() => {
    const etapasOrder = ["Prontidão", "Pré Alerta", "Gestão Aduaneira", "Entrega da Carga", "Conclusão"];
    const map: Record<string, { no_prazo: number; atencao: number; atrasado: number }> = {};
    etapasOrder.forEach(e => { map[e] = { no_prazo: 0, atencao: 0, atrasado: 0 }; });

    processes.forEach(p => {
      const f = p.faseSavoy || "Prontidão";
      if (!map[f]) map[f] = { no_prazo: 0, atencao: 0, atrasado: 0 };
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

  const getFarolPill = (status: string) => {
    switch (status) {
      case "no_prazo":
        return { bg: "bg-emerald-500/10 text-emerald-400 border-emerald-500/30", dot: "bg-emerald-400", label: "🟢 No Prazo" };
      case "atencao":
        return { bg: "bg-amber-500/10 text-amber-400 border-amber-500/30", dot: "bg-amber-400", label: "🟡 Atenção" };
      case "atrasado":
        return { bg: "bg-rose-500/10 text-rose-400 border-rose-500/30", dot: "bg-rose-400", label: "🔴 Atrasado" };
      default:
        return { bg: "bg-slate-800 text-slate-400 border-slate-700", dot: "bg-slate-500", label: "🔵 Concluído" };
    }
  };

  const getCanalPill = (canal: string) => {
    switch (canal?.toUpperCase()) {
      case "VERDE": return "bg-emerald-500/10 text-emerald-400 border-emerald-500/30";
      case "AMARELO": return "bg-amber-500/10 text-amber-400 border-amber-500/30";
      case "VERMELHO": return "bg-rose-500/10 text-rose-400 border-rose-500/30";
      default: return "bg-slate-800 text-slate-400 border-slate-700";
    }
  };

  const hasFiltros = busca || filtroFarol !== "TODOS" || filtroCanal !== "TODOS" || filtroModal !== "TODOS" || filtroFase !== "TODOS";

  return (
    <div className="space-y-5">
      {/* CABEÇALHO CLEAN DO FAROL OPERACIONAL */}
      <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-xl relative overflow-hidden">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="text-[10px] font-mono font-bold tracking-wider uppercase text-amber-400">
                Aba SLA Savoy
              </span>
              <span className="text-slate-600">•</span>
              <span className="text-xs text-slate-400">Controle Operacional por Dias Úteis</span>
            </div>
            <h1 className="text-2xl font-black text-white tracking-tight flex items-center gap-2">
              <Activity className="w-5 h-5 text-amber-400" />
              Farol Operacional & Prazos de SLA
            </h1>
            <p className="text-xs text-slate-400 mt-1 max-w-2xl">
              Acompanhamento de prazos e cumprimento de SLA da Savoy em <strong>dias úteis operacionais</strong> para todas as fases ativas.
            </p>
          </div>

          <button
            onClick={() => {
              const csvHeader = "Processo;PO Savoy;Fase Savoy;Etapa SLA;Dias Uteis;Status Farol;Modal;Canal\n";
              const csvRows = filteredProcesses.slice(0, 500).map(p => 
                `"${p.numeroProcesso}";"${p.refCliente}";"${p.faseSavoy || ''}";"${p.etapaSlaAtual || ''}";${p.farolDiasUteis || 0};"${p.farolStatus}";"${p.viaTransporte}";"${p.canalRfb}"`
              ).join("\n");
              const blob = new Blob([csvHeader + csvRows], { type: "text/csv;charset=utf-8;" });
              const url = URL.createObjectURL(blob);
              const a = document.createElement("a");
              a.href = url;
              a.download = `farol_sla_savoy_${new Date().toISOString().slice(0, 10)}.csv`;
              a.click();
            }}
            className="px-3.5 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-bold text-slate-200 border border-slate-700 flex items-center gap-2 transition self-start md:self-auto"
          >
            <Download className="w-3.5 h-3.5 text-amber-400" />
            Exportar CSV
          </button>
        </div>

        {/* 4 CARDS CLEAN DE SLA */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5 mt-5">
          <div className="p-4 rounded-2xl bg-slate-950/70 border border-slate-800/80">
            <div className="flex items-center justify-between text-xs text-emerald-400 mb-1.5 font-mono">
              <span>FAROL VERDE (NO PRAZO)</span>
              <span className="w-2 h-2 rounded-full bg-emerald-400" />
            </div>
            <div className="text-2xl font-black text-emerald-400 font-mono">{formatNumberBr(stats.noPrazo)}</div>
            <div className="text-[11px] text-slate-400 mt-1">{stats.taxaAderenciaSla}% de conformidade SLA</div>
          </div>

          <div className="p-4 rounded-2xl bg-slate-950/70 border border-slate-800/80">
            <div className="flex items-center justify-between text-xs text-amber-400 mb-1.5 font-mono">
              <span>ATENÇÃO / ATRASO</span>
              <AlertTriangle className="w-3.5 h-3.5 text-amber-400" />
            </div>
            <div className="flex items-baseline gap-2">
              <span className="text-2xl font-black text-amber-400 font-mono">{stats.atencao + stats.atrasado}</span>
              <span className="text-xs text-slate-400">processos</span>
            </div>
            <div className="text-[11px] text-slate-400 mt-1">
              {stats.atencao} atenção • <strong className="text-rose-400">{stats.atrasado} atrasados</strong>
            </div>
          </div>

          <div className="p-4 rounded-2xl bg-slate-950/70 border border-slate-800/80">
            <div className="flex items-center justify-between text-xs text-slate-400 mb-1.5 font-mono">
              <span>MÉDIA DIAS ÚTEIS</span>
              <Clock className="w-3.5 h-3.5 text-cyan-400" />
            </div>
            <div className="text-2xl font-black text-white font-mono">{stats.mediaDiasUteis} <span className="text-xs font-normal text-slate-400">d.u.</span></div>
            <div className="text-[11px] text-slate-400 mt-1">Tempo médio nas etapas ativas</div>
          </div>

          <div className="p-4 rounded-2xl bg-slate-950/70 border border-slate-800/80">
            <div className="flex items-center justify-between text-xs text-slate-400 mb-1.5 font-mono">
              <span>CONCLUÍDOS</span>
              <CheckCircle2 className="w-3.5 h-3.5 text-blue-400" />
            </div>
            <div className="text-2xl font-black text-white font-mono">{formatNumberBr(stats.concluidos)}</div>
            <div className="text-[11px] text-slate-400 mt-1">Histórico desembaraçado</div>
          </div>
        </div>
      </div>

      {/* BARRA DE FILTROS CLEAN */}
      <div className="p-3 rounded-2xl bg-slate-900 border border-slate-800 shadow-lg flex flex-col md:flex-row md:items-center justify-between gap-3 text-xs">
        <div className="relative flex-1 min-w-[240px]">
          <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
          <input
            type="text"
            placeholder="Filtrar processo, PO Savoy, etapa..."
            value={busca}
            onChange={(e) => setBusca(e.target.value)}
            className="w-full pl-9 pr-7 py-1.5 bg-slate-950 border border-slate-800 rounded-xl text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-amber-500/80"
          />
          {busca && (
            <button onClick={() => setBusca("")} className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-500 hover:text-white">
              <X className="w-3 h-3" />
            </button>
          )}
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <select
            value={filtroFarol}
            onChange={(e) => setFiltroFarol(e.target.value)}
            className="px-2.5 py-1.5 bg-slate-950 border border-slate-800 rounded-xl text-xs text-slate-300 focus:outline-none focus:border-amber-500/80"
          >
            <option value="TODOS">Farol: Todos</option>
            <option value="no_prazo">🟢 No Prazo</option>
            <option value="atencao">🟡 Atenção</option>
            <option value="atrasado">🔴 Atrasado</option>
            <option value="concluido">🔵 Concluído</option>
          </select>

          <select
            value={filtroFase}
            onChange={(e) => setFiltroFase(e.target.value)}
            className="px-2.5 py-1.5 bg-slate-950 border border-slate-800 rounded-xl text-xs text-slate-300 focus:outline-none focus:border-amber-500/80"
          >
            <option value="TODOS">Fase: Todas</option>
            {options.fases.map(f => (
              <option key={f} value={f}>{f}</option>
            ))}
          </select>

          <select
            value={filtroModal}
            onChange={(e) => setFiltroModal(e.target.value)}
            className="px-2.5 py-1.5 bg-slate-950 border border-slate-800 rounded-xl text-xs text-slate-300 focus:outline-none focus:border-amber-500/80"
          >
            <option value="TODOS">Modal: Todos</option>
            <option value="Marítimo">Marítimo</option>
            <option value="Rodoviário">Rodoviário</option>
            <option value="Aéreo">Aéreo</option>
          </select>

          <select
            value={filtroCanal}
            onChange={(e) => setFiltroCanal(e.target.value)}
            className="px-2.5 py-1.5 bg-slate-950 border border-slate-800 rounded-xl text-xs text-slate-300 focus:outline-none focus:border-amber-500/80"
          >
            <option value="TODOS">Canal: Todos</option>
            {options.canais.map(c => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>

          {hasFiltros && (
            <button
              onClick={() => {
                setBusca("");
                setFiltroFarol("TODOS");
                setFiltroCanal("TODOS");
                setFiltroModal("TODOS");
                setFiltroFase("TODOS");
              }}
              className="px-2.5 py-1.5 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-300 hover:text-white text-xs font-bold transition flex items-center gap-1"
            >
              <X className="w-3.5 h-3.5" />
              <span>Limpar</span>
            </button>
          )}

          <span className="text-xs font-mono text-slate-400 bg-slate-950 px-2.5 py-1.5 rounded-xl border border-slate-800 whitespace-nowrap">
            <strong className="text-white">{filteredProcesses.length}</strong> proc.
          </span>
        </div>
      </div>

      {/* GRÁFICOS DO FAROL */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <div className="bg-slate-900 border border-slate-800 rounded-3xl p-5 shadow-xl">
          <div className="flex items-center justify-between mb-3">
            <div>
              <h3 className="text-sm font-bold text-white">Gargalos Operacionais por Fase</h3>
              <p className="text-[11px] text-slate-400">Distribuição no prazo, atenção e atraso</p>
            </div>
            <TrendingUp className="w-4 h-4 text-amber-400" />
          </div>
          <div className="h-56">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartEtapasData} margin={{ top: 10, right: 20, left: -10, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#334155" vertical={false} />
                <XAxis dataKey="fase" stroke="#94a3b8" tick={{ fontSize: 10 }} />
                <YAxis stroke="#94a3b8" tick={{ fontSize: 10 }} />
                <Tooltip contentStyle={{ backgroundColor: "#0f172a", borderColor: "#334155", borderRadius: "0.75rem", color: "#fff", fontSize: "11px" }} />
                <Legend wrapperStyle={{ fontSize: "10px", paddingTop: "5px" }} />
                <Bar dataKey="No Prazo" stackId="a" fill="#10b981" />
                <Bar dataKey="Atenção" stackId="a" fill="#f59e0b" />
                <Bar dataKey="Atrasado" stackId="a" fill="#ef4444" radius={[3, 3, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-3xl p-5 shadow-xl">
          <div className="flex items-center justify-between mb-3">
            <div>
              <h3 className="text-sm font-bold text-white">Média Dias Úteis por Modal vs Meta</h3>
              <p className="text-[11px] text-slate-400">Tempo real em dias úteis versus prazo acordado</p>
            </div>
            <Clock className="w-4 h-4 text-cyan-400" />
          </div>
          <div className="h-56">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartModaisSlaData} margin={{ top: 10, right: 20, left: -10, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#334155" vertical={false} />
                <XAxis dataKey="modal" stroke="#94a3b8" tick={{ fontSize: 10 }} />
                <YAxis stroke="#94a3b8" tick={{ fontSize: 10 }} />
                <Tooltip contentStyle={{ backgroundColor: "#0f172a", borderColor: "#334155", borderRadius: "0.75rem", color: "#fff", fontSize: "11px" }} formatter={(val: any, name: string) => [`${val} d.u.`, name]} />
                <Legend wrapperStyle={{ fontSize: "10px", paddingTop: "5px" }} />
                <Bar dataKey="mediaDiasUteis" name="Real (d.u.)" fill="#38bdf8" radius={[4, 4, 0, 0]} />
                <Bar dataKey="metaSla" name="Meta Savoy (d.u.)" fill="#f59e0b" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* TABELA DO FAROL COM DIAS ÚTEIS */}
      <div className="bg-slate-900 border border-slate-800 rounded-3xl overflow-hidden shadow-xl">
        <div className="p-4 border-b border-slate-800 flex items-center justify-between">
          <span className="text-xs font-bold text-slate-200 flex items-center gap-2">
            <ClipboardList className="w-4 h-4 text-amber-400" />
            Processos Monitorados no Farol ({filteredProcesses.length})
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-slate-950 text-slate-400 text-[10px] uppercase tracking-wider border-b border-slate-800 font-mono">
                <th className="py-2.5 px-3.5">Farol</th>
                <th className="py-2.5 px-3.5">Dias Úteis</th>
                <th className="py-2.5 px-3.5">Processo Pibernat</th>
                <th className="py-2.5 px-3.5">PO Savoy</th>
                <th className="py-2.5 px-3.5">Fase</th>
                <th className="py-2.5 px-3.5">Etapa SLA</th>
                <th className="py-2.5 px-3.5">Modal</th>
                <th className="py-2.5 px-3.5">Status Aduaneiro</th>
                <th className="py-2.5 px-3.5">Canal</th>
                <th className="py-2.5 px-3.5 text-right">Ação</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60">
              {filteredProcesses.slice(0, 50).map((proc) => {
                const farolPill = getFarolPill(proc.farolStatus);
                const du = proc.farolDiasUteis || 0;

                return (
                  <tr
                    key={proc.id}
                    className="hover:bg-slate-800/30 transition cursor-pointer"
                    onClick={() => onSelectProcess && onSelectProcess(proc)}
                  >
                    <td className="py-2.5 px-3.5 whitespace-nowrap">
                      <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold border ${farolPill.bg}`}>
                        <span className={`w-1.5 h-1.5 rounded-full ${farolPill.dot}`} />
                        {farolPill.label}
                      </span>
                    </td>

                    <td className="py-2.5 px-3.5 whitespace-nowrap">
                      <div className="flex items-center gap-1">
                        <span className="font-mono font-bold text-white text-xs">{du}</span>
                        <span className="text-[10px] text-slate-400 font-mono">d.u.</span>
                        {du > 5 && (
                          <span className="px-1 py-0.2 rounded text-[9px] font-bold bg-rose-500/20 text-rose-300">
                            Atraso
                          </span>
                        )}
                      </div>
                    </td>

                    <td className="py-2.5 px-3.5 font-mono font-bold text-white whitespace-nowrap">
                      {proc.numeroProcesso}
                    </td>

                    <td className="py-2.5 px-3.5 font-mono font-bold text-amber-300 whitespace-nowrap">
                      {proc.refCliente || "-"}
                    </td>

                    <td className="py-2.5 px-3.5 whitespace-nowrap text-slate-300">
                      {proc.faseSavoy || "Prontidão"}
                    </td>

                    <td className="py-2.5 px-3.5 max-w-xs truncate text-slate-300" title={proc.etapaSlaAtual}>
                      {proc.etapaSlaAtual || "Acompanhamento"}
                    </td>

                    <td className="py-2.5 px-3.5 whitespace-nowrap text-slate-400">
                      {proc.viaTransporte}
                    </td>

                    <td className="py-2.5 px-3.5 whitespace-nowrap text-slate-300">
                      {proc.statusAduaneiro}
                    </td>

                    <td className="py-2.5 px-3.5 whitespace-nowrap">
                      <span className={`px-2 py-0.5 rounded text-[10px] font-bold border ${getCanalPill(proc.canalRfb)}`}>
                        {proc.canalRfb}
                      </span>
                    </td>

                    <td className="py-2.5 px-3.5 text-right whitespace-nowrap">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          if (onSelectProcess) onSelectProcess(proc);
                        }}
                        className="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-amber-500 hover:text-slate-950 text-slate-300 font-bold text-[11px] transition inline-flex items-center gap-1"
                      >
                        <Eye className="w-3 h-3" /> Ficha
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
