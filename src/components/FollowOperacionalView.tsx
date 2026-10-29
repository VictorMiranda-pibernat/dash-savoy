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
  MessageSquare,
  ShieldCheck,
  Truck,
  Ship,
  Plane,
  Box,
  Receipt,
  X
} from "lucide-react";
import type { SavoyProcessItem } from "../types";
import { formatDatePtBr, formatNumberBr } from "../utils";
import { Language, getTranslation } from "../i18n";
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid, Cell } from "recharts";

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
  const [filtroPorto, setFiltroPorto] = useState<string>("TODOS");
  const [filtroFase, setFiltroFase] = useState<string>("TODOS");
  const [filtroArmazenagem, setFiltroArmazenagem] = useState<string>("TODOS");

  // Estatísticas Rápidas do Farol
  const stats = useMemo(() => {
    const noPrazo = processes.filter(p => p.farolStatus === "no_prazo").length;
    const atencao = processes.filter(p => p.farolStatus === "atencao").length;
    const atrasado = processes.filter(p => p.farolStatus === "atrasado").length;
    const concluidos = processes.filter(p => p.farolStatus === "concluido").length;
    const containersTotal = processes.reduce((acc, p) => acc + (p.containers?.length || 0), 0);
    const demurrageRisks = processes.reduce((acc, p) => acc + (p.containers?.filter(c => c.isDemurrage)?.length || 0), 0);

    return { noPrazo, atencao, atrasado, concluidos, containersTotal, demurrageRisks };
  }, [processes]);

  // Opções Dinâmicas para Dropdowns
  const options = useMemo(() => {
    const portos = new Set<string>();
    const canais = new Set<string>();

    processes.forEach(p => {
      if (p.portoFronteira) portos.add(p.portoFronteira);
      if (p.canalRfb) canais.add(p.canalRfb);
    });

    return {
      portos: Array.from(portos).sort(),
      canais: Array.from(canais).sort()
    };
  }, [processes]);

  // Filtragem dos Processos
  const filteredProcesses = useMemo(() => {
    return processes.filter(p => {
      // Busca geral
      if (busca) {
        const b = busca.toLowerCase();
        const match = 
          (p.numeroProcesso || "").toLowerCase().includes(b) ||
          (p.refCliente || "").toLowerCase().includes(b) ||
          (p.diNumero || "").toLowerCase().includes(b) ||
          (p.exportador || "").toLowerCase().includes(b) ||
          (p.produto || "").toLowerCase().includes(b) ||
          (p.portoFronteira || "").toLowerCase().includes(b);
        if (!match) return false;
      }

      // Farol
      if (filtroFarol !== "TODOS") {
        if (p.farolStatus !== filtroFarol) return false;
      }

      // Canal
      if (filtroCanal !== "TODOS") {
        if (p.canalRfb !== filtroCanal) return false;
      }

      // Modal
      if (filtroModal !== "TODOS") {
        if (p.viaTransporte !== filtroModal) return false;
      }

      // Porto
      if (filtroPorto !== "TODOS") {
        if (p.portoFronteira !== filtroPorto) return false;
      }

      return true;
    });
  }, [processes, busca, filtroFarol, filtroCanal, filtroModal, filtroPorto]);

  const getFarolPill = (status: string) => {
    switch (status) {
      case "no_prazo":
        return { label: "No Prazo", bg: "bg-emerald-500/20 text-emerald-300 border-emerald-500/30", dot: "bg-emerald-400" };
      case "atencao":
        return { label: "Atenção", bg: "bg-amber-500/20 text-amber-300 border-amber-500/30", dot: "bg-amber-400" };
      case "atrasado":
        return { label: "Atrasado", bg: "bg-rose-500/20 text-rose-300 border-rose-500/30", dot: "bg-rose-400" };
      default:
        return { label: "Concluído", bg: "bg-blue-500/20 text-blue-300 border-blue-500/30", dot: "bg-blue-400" };
    }
  };

  const getCanalPill = (canal: string) => {
    const c = (canal || "").toUpperCase();
    if (c === "VERDE") return "bg-emerald-500/20 text-emerald-300 border-emerald-500/30";
    if (c === "AMARELO") return "bg-amber-500/20 text-amber-300 border-amber-500/30";
    if (c === "VERMELHO") return "bg-rose-500/20 text-rose-300 border-rose-500/30";
    return "bg-slate-800 text-slate-400 border-slate-700";
  };

  // Dados analíticos das regras da Planilha Savoy (SLA & Armazenagem)
  const fasesChartData = useMemo(() => {
    const counts: Record<string, number> = {
      "Prontidão": 0,
      "Pré-Alerta": 0,
      "Trânsito Internacional": 0,
      "Gestão Aduaneira": 0,
      "Entrega da Carga": 0,
      "Conclusão": 0
    };
    processes.forEach(p => {
      const f = p.faseSavoy || "Conclusão";
      if (counts[f] !== undefined) counts[f]++;
      else if (f.includes("Pront")) counts["Prontidão"]++;
      else if (f.includes("Alerta")) counts["Pré-Alerta"]++;
      else if (f.includes("Trâns")) counts["Trânsito Internacional"]++;
      else if (f.includes("Aduan")) counts["Gestão Aduaneira"]++;
      else if (f.includes("Entreg")) counts["Entrega da Carga"]++;
      else counts["Conclusão"]++;
    });
    return Object.entries(counts).map(([name, total]) => ({ name, total }));
  }, [processes]);

  const armazenagemChartData = useMemo(() => {
    let p1 = 0, p2 = 0, p3 = 0;
    processes.forEach(p => {
      const arm = p.periodoArmazenagem || "";
      if (arm.includes("1º")) p1++;
      else if (arm.includes("2º")) p2++;
      else if (arm.includes("3º")) p3++;
    });
    return [
      { name: "1º Período (Normal)", total: p1, color: "#10b981" },
      { name: "2º Período (Atenção)", total: p2, color: "#f59e0b" },
      { name: "3º+ Período (Crítico)", total: p3, color: "#ef4444" }
    ];
  }, [processes]);

  return (
    <div className="space-y-6 animate-fadeIn pb-16">
      
      {/* HEADER DA VISÃO DE FAROL OPERACIONAL */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl relative overflow-hidden">
        <div className="absolute top-0 right-0 w-96 h-96 bg-amber-500/5 rounded-full blur-3xl pointer-events-none" />

        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className="px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider rounded-full bg-amber-500/10 text-amber-400 border border-amber-500/20 flex items-center gap-1.5">
                <Clock className="w-3 h-3 text-amber-400" />
                Farol Operacional & Controle Savoy
              </span>
              <span className="px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider rounded-full bg-blue-500/10 text-blue-400 border border-blue-500/20">
                Pibernat Logística
              </span>
            </div>
            <h1 className="text-2xl font-black text-white tracking-tight">
              Farol Operacional & Rastreamento em Tempo Real
            </h1>
            <p className="text-xs text-slate-400 max-w-3xl">
              Acompanhamento ponta a ponta dos processos da <strong className="text-amber-300">Savoy Indústria de Cosméticos</strong>: SLAs por etapa, semáforo de criticidade, previsão de entrega na fábrica e controle preventivo de demurrage de contêineres.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <span className="px-3 py-1.5 rounded-xl bg-slate-950 border border-slate-800 text-xs font-mono text-slate-300">
              Processos Filtrados: <strong className="text-amber-400">{formatNumberBr(filteredProcesses.length)}</strong>
            </span>
          </div>
        </div>

        {/* 4 CARDS RESUMO DO FAROL */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-6 pt-6 border-t border-slate-800/80">
          <button
            onClick={() => setFiltroFarol(filtroFarol === "no_prazo" ? "TODOS" : "no_prazo")}
            className={`p-3.5 rounded-xl border text-left transition ${
              filtroFarol === "no_prazo" ? "bg-emerald-500/20 border-emerald-500/50" : "bg-slate-950/80 border-slate-800 hover:border-slate-700"
            }`}
          >
            <div className="flex items-center justify-between text-[11px] text-slate-400 font-mono mb-1">
              <span>No Prazo (Farol Verde)</span>
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-400" />
            </div>
            <span className="text-2xl font-black font-mono text-emerald-400 block">{stats.noPrazo}</span>
            <span className="text-[10px] text-slate-500">Dentro da meta de SLA</span>
          </button>

          <button
            onClick={() => setFiltroFarol(filtroFarol === "atencao" ? "TODOS" : "atencao")}
            className={`p-3.5 rounded-xl border text-left transition ${
              filtroFarol === "atencao" ? "bg-amber-500/20 border-amber-500/50" : "bg-slate-950/80 border-slate-800 hover:border-slate-700"
            }`}
          >
            <div className="flex items-center justify-between text-[11px] text-slate-400 font-mono mb-1">
              <span>Atenção (Farol Amarelo)</span>
              <span className="w-2.5 h-2.5 rounded-full bg-amber-400" />
            </div>
            <span className="text-2xl font-black font-mono text-amber-400 block">{stats.atencao}</span>
            <span className="text-[10px] text-slate-500">Próximo do limite de prazo</span>
          </button>

          <button
            onClick={() => setFiltroFarol(filtroFarol === "atrasado" ? "TODOS" : "atrasado")}
            className={`p-3.5 rounded-xl border text-left transition ${
              filtroFarol === "atrasado" ? "bg-rose-500/20 border-rose-500/50" : "bg-slate-950/80 border-slate-800 hover:border-slate-700"
            }`}
          >
            <div className="flex items-center justify-between text-[11px] text-slate-400 font-mono mb-1">
              <span>Atrasado (Farol Vermelho)</span>
              <span className="w-2.5 h-2.5 rounded-full bg-rose-500" />
            </div>
            <span className="text-2xl font-black font-mono text-rose-400 block">{stats.atrasado}</span>
            <span className="text-[10px] text-slate-500">Atraso documental/aduaneiro</span>
          </button>

          <button
            onClick={() => setFiltroFarol(filtroFarol === "concluido" ? "TODOS" : "concluido")}
            className={`p-3.5 rounded-xl border text-left transition ${
              filtroFarol === "concluido" ? "bg-blue-500/20 border-blue-500/50" : "bg-slate-950/80 border-slate-800 hover:border-slate-700"
            }`}
          >
            <div className="flex items-center justify-between text-[11px] text-slate-400 font-mono mb-1">
              <span>Concluídos / Histórico</span>
              <CheckCircle2 className="w-3.5 h-3.5 text-blue-400" />
            </div>
            <span className="text-2xl font-black font-mono text-blue-400 block">{stats.concluidos}</span>
            <span className="text-[10px] text-slate-500">Desembaraçados e finalizados</span>
          </button>
        </div>

        {/* ============================================================
         * GRÁFICOS ANALÍTICOS DAS 2 ABAS DA PLANILHA SAVOY
         * ============================================================ */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 mt-6">
          {/* Gráfico 1: Esteira por Fase Operacional Savoy (Aba SLA) */}
          <div className="p-4 rounded-xl bg-slate-950/80 border border-slate-800">
            <div className="flex items-center justify-between mb-2">
              <div>
                <h3 className="text-xs font-bold text-white uppercase tracking-wider flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5 text-amber-400" />
                  Esteira Operacional por Fase (Planilha SLA)
                </h3>
                <p className="text-[10px] text-slate-400">Distribuição do volume conforme as 6 etapas do fluxo Savoy</p>
              </div>
              <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded bg-amber-500/10 text-amber-300 border border-amber-500/20">
                Aba SLA
              </span>
            </div>
            <div className="h-44 w-full mt-2">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={fasesChartData} layout="vertical" margin={{ top: 5, right: 30, left: 40, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" horizontal={false} />
                  <XAxis type="number" stroke="#64748b" tick={{ fontSize: 10, fill: "#94a3b8" }} />
                  <YAxis type="category" dataKey="name" stroke="#64748b" tick={{ fontSize: 10, fill: "#e2e8f0" }} width={120} />
                  <Tooltip 
                    contentStyle={{ backgroundColor: "#020617", borderColor: "#334155", borderRadius: "0.75rem", fontSize: "11px" }}
                    formatter={(val: any) => [`${formatNumberBr(Number(val))} processos`, "Volume"]}
                  />
                  <Bar dataKey="total" radius={[0, 4, 4, 0]}>
                    {fasesChartData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={index === 0 ? "#38bdf8" : index === 1 ? "#fbbf24" : index === 2 ? "#818cf8" : index === 3 ? "#34d399" : index === 4 ? "#f43f5e" : "#60a5fa"} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Gráfico 2: Monitoramento de Armazenagem & Riscos (Aba Armazenagem) */}
          <div className="p-4 rounded-xl bg-slate-950/80 border border-slate-800">
            <div className="flex items-center justify-between mb-2">
              <div>
                <h3 className="text-xs font-bold text-white uppercase tracking-wider flex items-center gap-1.5">
                  <Box className="w-3.5 h-3.5 text-cyan-400" />
                  Monitoramento de Armazenagem (Aba Armazenagem)
                </h3>
                <p className="text-[10px] text-slate-400">Controle preventivo de virada de período e custos extras</p>
              </div>
              <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded bg-cyan-500/10 text-cyan-300 border border-cyan-500/20">
                Aba Armazenagem
              </span>
            </div>
            <div className="grid grid-cols-3 gap-2 mt-2 mb-2">
              {armazenagemChartData.map((item, idx) => (
                <div key={idx} className="p-2 rounded-lg bg-slate-900 border border-slate-800 text-center">
                  <span className="text-[10px] font-mono text-slate-400 block truncate">{item.name}</span>
                  <span className="text-base font-black font-mono mt-0.5 block" style={{ color: item.color }}>
                    {formatNumberBr(item.total)}
                  </span>
                </div>
              ))}
            </div>
            <div className="h-28 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={armazenagemChartData} margin={{ top: 5, right: 10, left: 10, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} />
                  <XAxis dataKey="name" stroke="#64748b" tick={{ fontSize: 10, fill: "#94a3b8" }} />
                  <YAxis stroke="#64748b" tick={{ fontSize: 10, fill: "#94a3b8" }} />
                  <Tooltip 
                    contentStyle={{ backgroundColor: "#020617", borderColor: "#334155", borderRadius: "0.75rem", fontSize: "11px" }}
                    formatter={(val: any) => [`${formatNumberBr(Number(val))} processos`, "Quantidade"]}
                  />
                  <Bar dataKey="total" radius={[4, 4, 0, 0]}>
                    {armazenagemChartData.map((entry, index) => (
                      <Cell key={`cell-arm-${index}`} fill={entry.color} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        {/* BARRA DE FILTROS */}
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-3 mt-4 pt-4 border-t border-slate-800/60">
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Buscar processo, PO, fornecedor..."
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
      </div>

      {/* TABELA DO FAROL OPERACIONAL SAVOY */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-xl">
        <div className="p-4 border-b border-slate-800 flex items-center justify-between">
          <span className="text-xs font-bold text-slate-300 uppercase tracking-wider flex items-center gap-2">
            <ClipboardList className="w-4 h-4 text-amber-400" />
            Processos Monitorados no Farol Operacional ({filteredProcesses.length})
          </span>
          {(busca || filtroFarol !== "TODOS" || filtroCanal !== "TODOS" || filtroModal !== "TODOS" || filtroPorto !== "TODOS") && (
            <button
              onClick={() => {
                setBusca("");
                setFiltroFarol("TODOS");
                setFiltroCanal("TODOS");
                setFiltroModal("TODOS");
                setFiltroPorto("TODOS");
              }}
              className="text-xs text-amber-400 hover:text-amber-300 flex items-center gap-1 font-bold"
            >
              <X className="w-3.5 h-3.5" /> Limpar Filtros
            </button>
          )}
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-slate-950 text-slate-400 text-[11px] uppercase tracking-wider border-b border-slate-800 font-mono">
                <th className="py-3 px-4">Farol</th>
                <th className="py-3 px-4">Processo Pibernat</th>
                <th className="py-3 px-4">PO Savoy</th>
                <th className="py-3 px-4">Fase & Etapa Savoy</th>
                <th className="py-3 px-4">Fornecedor / Insumo</th>
                <th className="py-3 px-4">Modal / Recinto</th>
                <th className="py-3 px-4">Armazenagem</th>
                <th className="py-3 px-4">Status Aduaneiro</th>
                <th className="py-3 px-4">Canal</th>
                <th className="py-3 px-4">Contêineres</th>
                <th className="py-3 px-4 text-right">Ação</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800">
              {filteredProcesses.slice(0, 100).map((proc) => {
                const farolPill = getFarolPill(proc.farolStatus);
                const hasDemurrage = proc.containers?.some(c => c.isDemurrage);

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

                    <td className="py-3 px-4 font-mono font-bold text-white whitespace-nowrap">
                      {proc.numeroProcesso}
                      {proc.documentId && (
                        <span className="block text-[10px] text-slate-500 font-normal">
                          ID #{proc.documentId}
                        </span>
                      )}
                    </td>

                    <td className="py-3 px-4 font-mono font-bold text-amber-300 whitespace-nowrap">
                      {proc.refCliente || "-"}
                    </td>

                    <td className="py-3 px-4 max-w-xs">
                      <span className="font-bold text-slate-200 block truncate" title={proc.exportador}>
                        {proc.exportador}
                      </span>
                      <span className="text-[11px] text-slate-400 block truncate" title={proc.produto}>
                        {proc.produto}
                      </span>
                    </td>

                    <td className="py-3 px-4 whitespace-nowrap">
                      <span className="text-slate-300 font-bold block">{proc.viaTransporte}</span>
                      <span className="text-[10px] font-mono text-slate-500 block truncate max-w-[140px]" title={proc.portoFronteira}>
                        {proc.portoFronteira}
                      </span>
                    </td>

                    <td className="py-3 px-4 whitespace-nowrap">
                      <span className="font-bold text-slate-200 block">{proc.statusAduaneiro}</span>
                      <span className="text-[10px] text-slate-500 block">
                        DI: {proc.diNumero || "Pendente"}
                      </span>
                    </td>

                    <td className="py-3 px-4 whitespace-nowrap">
                      <span className={`px-2 py-0.5 rounded text-[10px] font-bold border ${getCanalPill(proc.canalRfb)}`}>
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
