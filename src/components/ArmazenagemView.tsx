import React, { useState, useMemo } from "react";
import { 
  Box, 
  Search, 
  Download, 
  Clock, 
  AlertTriangle, 
  Ship, 
  Plane, 
  Truck, 
  Eye, 
  X,
  Building2,
  TrendingUp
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
  Cell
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

  // Estatísticas de Armazenagem
  const stats = useMemo(() => {
    const comCarga = processes.filter(p => (p.diasArmazenagem && p.diasArmazenagem > 0) || p.dataChegada);
    const p1 = processes.filter(p => (p.periodoArmazenagem || "").includes("1º") || (p.riscoArmazenagem === "normal" && (p.diasArmazenagem || 0) > 0)).length;
    const p2 = processes.filter(p => (p.periodoArmazenagem || "").includes("2º") || p.riscoArmazenagem === "alerta").length;
    const p3 = processes.filter(p => (p.periodoArmazenagem || "").includes("3º") || p.riscoArmazenagem === "critico").length;
    
    const procsWithDays = processes.filter(p => (p.diasArmazenagem || 0) > 0);
    const mediaDias = procsWithDays.length > 0 
      ? Math.round(procsWithDays.reduce((acc, p) => acc + (p.diasArmazenagem || 0), 0) / procsWithDays.length)
      : 0;

    const demurrageTotal = processes.reduce((acc, p) => acc + (p.containers?.filter(c => c.isDemurrage)?.length || 0), 0);

    return {
      totalEmRecinto: comCarga.length,
      periodo1: p1,
      periodo2: p2,
      periodo3: p3,
      mediaDias,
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

      if (filtroPeriodo !== "TODOS") {
        if (filtroPeriodo === "1" && !(p.periodoArmazenagem || "").includes("1º")) return false;
        if (filtroPeriodo === "2" && !(p.periodoArmazenagem || "").includes("2º")) return false;
        if (filtroPeriodo === "3" && !(p.periodoArmazenagem || "").includes("3º")) return false;
      }

      if (filtroModal !== "TODOS" && p.viaTransporte !== filtroModal) return false;
      if (filtroPorto !== "TODOS" && p.portoFronteira !== filtroPorto) return false;

      return true;
    });
  }, [processes, busca, filtroPeriodo, filtroModal, filtroPorto]);

  const chartPeriodosData = useMemo(() => {
    return [
      { name: "1º Período (Livre)", value: stats.periodo1, color: "#10b981" },
      { name: "2º Período (Atenção)", value: stats.periodo2, color: "#f59e0b" },
      { name: "3º+ Período (Crítico)", value: stats.periodo3, color: "#ef4444" }
    ];
  }, [stats]);

  const chartModaisData = useMemo(() => {
    const map: Record<string, { total: number; diasSum: number }> = {};
    processes.forEach(p => {
      const m = p.viaTransporte || "Marítimo";
      if (!map[m]) map[m] = { total: 0, diasSum: 0 };
      map[m].total += 1;
      map[m].diasSum += (p.diasArmazenagem || 0);
    });

    return Object.entries(map).map(([modal, item]) => ({
      modal,
      mediaDias: item.total > 0 ? Math.round(item.diasSum / item.total) : 0
    }));
  }, [processes]);

  const getPeriodoBadge = (periodo?: string, risco?: string) => {
    const p = periodo || "";
    if (p.includes("1º") || risco === "normal") {
      return { label: p || "1º Período", bg: "bg-emerald-500/10 text-emerald-400 border-emerald-500/30", dot: "bg-emerald-400" };
    }
    if (p.includes("2º") || risco === "alerta") {
      return { label: p || "2º Período", bg: "bg-amber-500/10 text-amber-400 border-amber-500/30", dot: "bg-amber-400" };
    }
    if (p.includes("3º") || risco === "critico") {
      return { label: p || "3º+ Período", bg: "bg-rose-500/10 text-rose-400 border-rose-500/30", dot: "bg-rose-400" };
    }
    return { label: p || "Não Iniciada", bg: "bg-slate-800 text-slate-400 border-slate-700", dot: "bg-slate-500" };
  };

  const hasFiltros = busca || filtroPeriodo !== "TODOS" || filtroModal !== "TODOS" || filtroPorto !== "TODOS";

  return (
    <div className="space-y-5">
      {/* CABEÇALHO CLEAN DE ARMAZENAGEM */}
      <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-xl relative overflow-hidden">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="text-[10px] font-mono font-bold tracking-wider uppercase text-amber-400">
                Aba ARMAZENAGEM Savoy
              </span>
              <span className="text-slate-600">•</span>
              <span className="text-xs text-slate-400">Prazos de Estadia & Recintos Alfandegados</span>
            </div>
            <h1 className="text-2xl font-black text-white tracking-tight flex items-center gap-2">
              <Box className="w-5 h-5 text-amber-400" />
              Gestão de Armazenagem & Prazos de Recinto
            </h1>
            <p className="text-xs text-slate-400 mt-1 max-w-2xl">
              Controle de estadia e prevenção de custos adicionais nos terminais alfandegados da Savoy (Santos, Paranaguá, Viracopos, Guarulhos).
            </p>
          </div>

          <button
            onClick={() => {
              const csvHeader = "Processo;PO Savoy;Modal;Recinto;Dias Armazenagem;Período;Status Aduaneiro;Canal\n";
              const csvRows = filteredProcesses.slice(0, 500).map(p => 
                `"${p.numeroProcesso}";"${p.refCliente}";"${p.viaTransporte}";"${p.portoFronteira}";${p.diasArmazenagem || 0};"${p.periodoArmazenagem || ''}";"${p.statusAduaneiro}";"${p.canalRfb}"`
              ).join("\n");
              const blob = new Blob([csvHeader + csvRows], { type: "text/csv;charset=utf-8;" });
              const url = URL.createObjectURL(blob);
              const a = document.createElement("a");
              a.href = url;
              a.download = `armazenagem_savoy_${new Date().toISOString().slice(0, 10)}.csv`;
              a.click();
            }}
            className="px-3.5 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-bold text-slate-200 border border-slate-700 flex items-center gap-2 transition self-start md:self-auto"
          >
            <Download className="w-3.5 h-3.5 text-amber-400" />
            Exportar CSV
          </button>
        </div>

        {/* 4 CARDS CLEAN DE ARMAZENAGEM */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5 mt-5">
          <div className="p-4 rounded-2xl bg-slate-950/70 border border-slate-800/80">
            <div className="flex items-center justify-between text-xs text-slate-400 mb-1.5 font-mono">
              <span>TOTAL EM RECINTO</span>
              <Box className="w-3.5 h-3.5 text-slate-400" />
            </div>
            <div className="text-2xl font-black text-white font-mono">{formatNumberBr(stats.totalEmRecinto)}</div>
            <div className="text-[11px] text-slate-400 mt-1">Cargas monitoradas no porto/aeroporto</div>
          </div>

          <div className="p-4 rounded-2xl bg-slate-950/70 border border-slate-800/80">
            <div className="flex items-center justify-between text-xs text-emerald-400 mb-1.5 font-mono">
              <span>1º PERÍODO (LIVRE)</span>
              <span className="w-2 h-2 rounded-full bg-emerald-400" />
            </div>
            <div className="text-2xl font-black text-emerald-400 font-mono">{formatNumberBr(stats.periodo1)}</div>
            <div className="text-[11px] text-slate-400 mt-1">Franquia contratual sem sobrecusto</div>
          </div>

          <div className="p-4 rounded-2xl bg-slate-950/70 border border-slate-800/80">
            <div className="flex items-center justify-between text-xs text-amber-400 mb-1.5 font-mono">
              <span>2º E 3º+ PERÍODOS</span>
              <AlertTriangle className="w-3.5 h-3.5 text-amber-400" />
            </div>
            <div className="flex items-baseline gap-2">
              <span className="text-2xl font-black text-amber-400 font-mono">{stats.periodo2 + stats.periodo3}</span>
              <span className="text-xs text-slate-400">cargas</span>
            </div>
            <div className="text-[11px] text-slate-400 mt-1">
              {stats.periodo2} atenção • <strong className="text-rose-400">{stats.periodo3} crítico</strong>
            </div>
          </div>

          <div className="p-4 rounded-2xl bg-slate-950/70 border border-slate-800/80">
            <div className="flex items-center justify-between text-xs text-slate-400 mb-1.5 font-mono">
              <span>MÉDIA EM RECINTO</span>
              <Clock className="w-3.5 h-3.5 text-cyan-400" />
            </div>
            <div className="text-2xl font-black text-white font-mono">{stats.mediaDias} <span className="text-xs font-normal text-slate-400">dias</span></div>
            <div className="text-[11px] text-slate-400 mt-1">
              {stats.demurrageTotal > 0 ? (
                <span className="text-rose-400 font-bold">{stats.demurrageTotal} demurrage ativo</span>
              ) : (
                "Demurrage sob controle"
              )}
            </div>
          </div>
        </div>
      </div>

      {/* MATRIZ DE REGRAS SAVOY (MINIMALISTA) */}
      <div className="p-4 rounded-2xl bg-slate-900 border border-slate-800 shadow-md">
        <div className="flex items-center justify-between mb-2">
          <span className="text-[11px] font-mono font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
            <Building2 className="w-3.5 h-3.5 text-amber-400" />
            Parâmetros Contratuais de Armazenagem Savoy
          </span>
          <span className="text-[10px] text-slate-500 font-mono">Matriz Oficial</span>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-2.5 text-xs">
          <div className="p-2.5 rounded-xl bg-slate-950 border border-slate-800/80">
            <span className="font-bold text-white block">Marítimo FCL</span>
            <span className="text-[11px] text-slate-400">1º Período: <strong>15 dias</strong> • 2º: 16-30d</span>
          </div>
          <div className="p-2.5 rounded-xl bg-slate-950 border border-slate-800/80">
            <span className="font-bold text-white block">Marítimo LCL</span>
            <span className="text-[11px] text-slate-400">1º Período: <strong>7 dias</strong> • 2º: 8-14d</span>
          </div>
          <div className="p-2.5 rounded-xl bg-slate-950 border border-slate-800/80">
            <span className="font-bold text-white block">Aéreo</span>
            <span className="text-[11px] text-slate-400">1º Período: <strong>2 dias</strong> • 2º: 3-5d</span>
          </div>
          <div className="p-2.5 rounded-xl bg-slate-950 border border-slate-800/80">
            <span className="font-bold text-white block">Rodoviário</span>
            <span className="text-[11px] text-slate-400">1º Período: <strong>6 horas</strong> (0,25d)</span>
          </div>
        </div>
      </div>

      {/* BARRA DE FILTROS CLEAN */}
      <div className="p-3 rounded-2xl bg-slate-900 border border-slate-800 shadow-lg flex flex-col md:flex-row md:items-center justify-between gap-3 text-xs">
        <div className="relative flex-1 min-w-[240px]">
          <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
          <input
            type="text"
            placeholder="Filtrar processo, PO Savoy, recinto..."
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
            value={filtroPeriodo}
            onChange={(e) => setFiltroPeriodo(e.target.value)}
            className="px-2.5 py-1.5 bg-slate-950 border border-slate-800 rounded-xl text-xs text-slate-300 focus:outline-none focus:border-amber-500/80"
          >
            <option value="TODOS">Período: Todos</option>
            <option value="1">🟢 1º Período (Livre)</option>
            <option value="2">🟡 2º Período (Atenção)</option>
            <option value="3">🔴 3º+ Período (Crítico)</option>
          </select>

          <select
            value={filtroModal}
            onChange={(e) => setFiltroModal(e.target.value)}
            className="px-2.5 py-1.5 bg-slate-950 border border-slate-800 rounded-xl text-xs text-slate-300 focus:outline-none focus:border-amber-500/80"
          >
            <option value="TODOS">Modal: Todos</option>
            <option value="Marítimo">Marítimo</option>
            <option value="Aéreo">Aéreo</option>
            <option value="Rodoviário">Rodoviário</option>
          </select>

          <select
            value={filtroPorto}
            onChange={(e) => setFiltroPorto(e.target.value)}
            className="px-2.5 py-1.5 bg-slate-950 border border-slate-800 rounded-xl text-xs text-slate-300 focus:outline-none focus:border-amber-500/80"
          >
            <option value="TODOS">Recinto / Porto: Todos</option>
            {portosList.map(p => (
              <option key={p} value={p}>{p}</option>
            ))}
          </select>

          {hasFiltros && (
            <button
              onClick={() => {
                setBusca("");
                setFiltroPeriodo("TODOS");
                setFiltroModal("TODOS");
                setFiltroPorto("TODOS");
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

      {/* GRÁFICOS CLEAN DE ARMAZENAGEM */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <div className="bg-slate-900 border border-slate-800 rounded-3xl p-5 shadow-xl">
          <div className="flex items-center justify-between mb-3">
            <div>
              <h3 className="text-sm font-bold text-white">Distribuição por Período Tarifário</h3>
              <p className="text-[11px] text-slate-400">Processos por faixa contratual de estadia</p>
            </div>
            <TrendingUp className="w-4 h-4 text-amber-400" />
          </div>
          <div className="h-56">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartPeriodosData} layout="vertical" margin={{ top: 10, right: 20, left: 10, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#334155" horizontal={false} />
                <XAxis type="number" stroke="#94a3b8" tick={{ fontSize: 10 }} />
                <YAxis dataKey="name" type="category" stroke="#94a3b8" tick={{ fontSize: 10 }} width={120} />
                <Tooltip contentStyle={{ backgroundColor: "#0f172a", borderColor: "#334155", borderRadius: "0.75rem", color: "#fff", fontSize: "11px" }} />
                <Bar dataKey="value" radius={[0, 4, 4, 0]}>
                  {chartPeriodosData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-3xl p-5 shadow-xl">
          <div className="flex items-center justify-between mb-3">
            <div>
              <h3 className="text-sm font-bold text-white">Permanência Média por Modal (Dias)</h3>
              <p className="text-[11px] text-slate-400">Tempo de permanência em recinto</p>
            </div>
            <Clock className="w-4 h-4 text-cyan-400" />
          </div>
          <div className="h-56">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartModaisData} margin={{ top: 10, right: 20, left: -10, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#334155" vertical={false} />
                <XAxis dataKey="modal" stroke="#94a3b8" tick={{ fontSize: 10 }} />
                <YAxis stroke="#94a3b8" tick={{ fontSize: 10 }} />
                <Tooltip contentStyle={{ backgroundColor: "#0f172a", borderColor: "#334155", borderRadius: "0.75rem", color: "#fff", fontSize: "11px" }} formatter={(val: any) => [`${val} dias`, "Média em Recinto"]} />
                <Bar dataKey="mediaDias" fill="#38bdf8" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* TABELA DE ARMAZENAGEM */}
      <div className="bg-slate-900 border border-slate-800 rounded-3xl overflow-hidden shadow-xl">
        <div className="p-4 border-b border-slate-800 flex items-center justify-between">
          <span className="text-xs font-bold text-slate-200 flex items-center gap-2">
            <Box className="w-4 h-4 text-amber-400" />
            Processos em Recinto Alfandegado ({filteredProcesses.length})
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-slate-950 text-slate-400 text-[10px] uppercase tracking-wider border-b border-slate-800 font-mono">
                <th className="py-2.5 px-3.5">Período</th>
                <th className="py-2.5 px-3.5">Dias Recinto</th>
                <th className="py-2.5 px-3.5">Processo Pibernat</th>
                <th className="py-2.5 px-3.5">PO Savoy</th>
                <th className="py-2.5 px-3.5">Modal</th>
                <th className="py-2.5 px-3.5">Porto / Recinto</th>
                <th className="py-2.5 px-3.5">Data Chegada</th>
                <th className="py-2.5 px-3.5">Status Aduaneiro</th>
                <th className="py-2.5 px-3.5 text-right">Ação</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60">
              {filteredProcesses.slice(0, 50).map((proc) => {
                const badge = getPeriodoBadge(proc.periodoArmazenagem, proc.riscoArmazenagem);
                const dias = proc.diasArmazenagem || 0;

                return (
                  <tr
                    key={proc.id}
                    className="hover:bg-slate-800/30 transition cursor-pointer"
                    onClick={() => onSelectProcess && onSelectProcess(proc)}
                  >
                    <td className="py-2.5 px-3.5 whitespace-nowrap">
                      <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold border ${badge.bg}`}>
                        <span className={`w-1.5 h-1.5 rounded-full ${badge.dot}`} />
                        {badge.label}
                      </span>
                    </td>

                    <td className="py-2.5 px-3.5 whitespace-nowrap">
                      <div className="flex items-center gap-1">
                        <span className="font-mono font-bold text-white text-xs">{dias}</span>
                        <span className="text-[10px] text-slate-400 font-mono">dias</span>
                      </div>
                    </td>

                    <td className="py-2.5 px-3.5 font-mono font-bold text-white whitespace-nowrap">
                      {proc.numeroProcesso}
                    </td>

                    <td className="py-2.5 px-3.5 font-mono font-bold text-amber-300 whitespace-nowrap">
                      {proc.refCliente || "-"}
                    </td>

                    <td className="py-2.5 px-3.5 whitespace-nowrap text-slate-400">
                      {proc.viaTransporte}
                    </td>

                    <td className="py-2.5 px-3.5 max-w-xs truncate text-slate-300" title={proc.portoFronteira}>
                      {proc.portoFronteira}
                    </td>

                    <td className="py-2.5 px-3.5 whitespace-nowrap font-mono text-slate-400">
                      {proc.dataChegada ? formatDatePtBr(proc.dataChegada) : "-"}
                    </td>

                    <td className="py-2.5 px-3.5 whitespace-nowrap text-slate-300">
                      {proc.statusAduaneiro}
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
