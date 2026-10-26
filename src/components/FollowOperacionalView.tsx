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
  X
} from "lucide-react";
import { FOLLOW_PMI_RECORDS, FollowPmiItem } from "../followPmiData";
import type { PmiProcessItem } from "../types";
import { Language, getTranslation } from "../i18n";

interface FollowOperacionalViewProps {
  processes: PmiProcessItem[];
  onSelectProcess?: (process: PmiProcessItem) => void;
  language?: Language;
}

export function FollowOperacionalView({
  processes,
  onSelectProcess,
  language = "pt"
}: FollowOperacionalViewProps) {
  const t = getTranslation(language);

  // Estados de Filtro do Follow
  const [busca, setBusca] = useState<string>("");
  const [filtroStatusLpco, setFiltroStatusLpco] = useState<string>("TODOS");
  const [filtroCanalInspecao, setFiltroCanalInspecao] = useState<string>("TODOS");
  const [filtroFronteira, setFiltroFronteira] = useState<string>("TODOS");
  const [filtroExportador, setFiltroExportador] = useState<string>("TODOS");

  // Dicionário de Processos BigQuery indexados por número da Ref PMI para correlação instantânea
  const processesByRef = useMemo(() => {
    const map = new Map<string, PmiProcessItem>();
    processes.forEach(p => {
      if (p.refPmi) {
        // Normaliza extraindo dígitos (ex: "PMI 893920" -> "893920", "IMP893920" -> "893920")
        const digits = p.refPmi.replace(/\D/g, "");
        if (digits) {
          map.set(digits, p);
        }
        map.set(p.refPmi.trim().toUpperCase(), p);
      }
      if (p.lpcoNumero) {
        map.set(p.lpcoNumero.trim().toUpperCase(), p);
      }
    });
    return map;
  }, [processes]);

  // Enriquecer registros de follow com processo correlacionado do BigQuery
  const enrichedFollowRecords = useMemo(() => {
    return FOLLOW_PMI_RECORDS.map(item => {
      const matchedProcess = processesByRef.get(item.refNumero) || 
                             processesByRef.get(item.refPmiOriginal.trim().toUpperCase()) ||
                             processesByRef.get(item.lpco.trim().toUpperCase());
      return {
        ...item,
        matchedProcess
      };
    });
  }, [processesByRef]);

  // Listas Dinâmicas de Opções para Filtros
  const options = useMemo(() => {
    const statuses = new Set<string>();
    const canais = new Set<string>();
    const fronteiras = new Set<string>();
    const exportadores = new Set<string>();

    FOLLOW_PMI_RECORDS.forEach(r => {
      if (r.statusLpco) statuses.add(r.statusLpco);
      if (r.canalInspecao) canais.add(r.canalInspecao);
      if (r.fronteira) fronteiras.add(r.fronteira);
      if (r.exportador) exportadores.add(r.exportador);
    });

    return {
      statuses: Array.from(statuses).sort(),
      canais: Array.from(canais).sort(),
      fronteiras: Array.from(fronteiras).sort(),
      exportadores: Array.from(exportadores).sort()
    };
  }, []);

  // Filtragem dos registros
  const filteredRecords = useMemo(() => {
    const searchLower = busca.trim().toLowerCase();

    return enrichedFollowRecords.filter(item => {
      if (filtroStatusLpco !== "TODOS" && item.statusLpco !== filtroStatusLpco) return false;
      if (filtroCanalInspecao !== "TODOS" && item.canalInspecao !== filtroCanalInspecao) return false;
      if (filtroFronteira !== "TODOS" && item.fronteira !== filtroFronteira) return false;
      if (filtroExportador !== "TODOS" && item.exportador !== filtroExportador) return false;

      if (searchLower) {
        const rowText = `${item.refPmiOriginal} ${item.exportador} ${item.fronteira} ${item.lpco} ${item.statusLpco} ${item.canalInspecao} ${item.parecerOperacional}`.toLowerCase();
        if (!rowText.includes(searchLower)) return false;
      }

      return true;
    });
  }, [enrichedFollowRecords, busca, filtroStatusLpco, filtroCanalInspecao, filtroFronteira, filtroExportador]);

  // Métricas agregadas do Follow
  const kpis = useMemo(() => {
    let deferidos = 0;
    let inspecaoAmostra = 0;
    let emAnalise = 0;
    let emExigencia = 0;

    FOLLOW_PMI_RECORDS.forEach(r => {
      const s = (r.statusLpco || "").toUpperCase();
      const c = (r.canalInspecao || "").toUpperCase();
      if (s === "DEFERIDO") deferidos++;
      if (s === "INSPEÇÃO FISICA" || c === "COLETA DE AMOSTRA" || c === "CONF FISICA") inspecaoAmostra++;
      if (s === "EM ANALISE" || s === "EM ANÁLISE") emAnalise++;
      if (s === "EM EXIGENCIA" || s === "EM EXIGÊNCIA") emExigencia++;
    });

    return {
      total: FOLLOW_PMI_RECORDS.length,
      deferidos,
      inspecaoAmostra,
      emAnalise,
      emExigencia
    };
  }, []);

  // Exportar para CSV com a mesma estrutura da planilha original
  const handleExportCsv = () => {
    const headers = [
      "PMI",
      "EXPORTADOR",
      "FRONTEIRA",
      "LPCO",
      "STATUS LPCO",
      "CANAL DE INSPECAO",
      "REGISTRO LPCO",
      "DATA CHEGADA",
      "LIBERACAO",
      "SAIDA",
      "STATUS / PARECER OPERACIONAL",
      "PROCESSO PIB FCOMEX",
      "DI NUMERO"
    ];

    const rows = filteredRecords.map(r => [
      `"${r.refPmiOriginal}"`,
      `"${r.exportador}"`,
      `"${r.fronteira}"`,
      `"${r.lpco}"`,
      `"${r.statusLpco}"`,
      `"${r.canalInspecao}"`,
      `"${r.registroLpco}"`,
      `"${r.dataChegada}"`,
      `"${r.liberacao}"`,
      `"${r.saida}"`,
      `"${(r.parecerOperacional || '').replace(/"/g, '""')}"`,
      `"${r.matchedProcess ? r.matchedProcess.numeroProcesso : ''}"`,
      `"${r.matchedProcess && r.matchedProcess.diNumero ? r.matchedProcess.diNumero : ''}"`
    ]);

    const csvContent = "\uFEFF" + [headers.join(";"), ...rows.map(row => row.join(";"))].join("\n");
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.setAttribute("download", `FOLLOW_PMI_PIBERNAT_${new Date().toISOString().split("T")[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const hasActiveFilters = filtroStatusLpco !== "TODOS" || filtroCanalInspecao !== "TODOS" || filtroFronteira !== "TODOS" || filtroExportador !== "TODOS" || busca.trim() !== "";

  const clearFilters = () => {
    setBusca("");
    setFiltroStatusLpco("TODOS");
    setFiltroCanalInspecao("TODOS");
    setFiltroFronteira("TODOS");
    setFiltroExportador("TODOS");
  };

  return (
    <div className="space-y-6 animate-fadeIn">
      
      {/* ============================================================
       * HEADER DO FOLLOW OPERACIONAL
       * ============================================================ */}
      <div className="p-6 rounded-2xl border shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-4" style={{background:'var(--bg-card)', borderColor:'var(--border-base)'}}>
        <div className="space-y-1">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-[10px] font-mono font-bold uppercase tracking-widest px-2.5 py-0.5 rounded-full bg-blue-500/20 text-blue-300 border border-blue-500/30 flex items-center gap-1.5">
              <ClipboardList className="w-3.5 h-3.5 text-blue-400" />
              PLANILHA OPERACIONAL DA EQUIPE PIBERNAT
            </span>
            <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 font-bold">
              RODOVIÁRIO & FRONTEIRAS
            </span>
            <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 font-bold">
              PMI FOODS
            </span>
          </div>

          <h2 className="text-xl font-black text-white tracking-wide flex items-center gap-2">
            <span>Follow Operacional Diário de Cargas Rodoviárias</span>
          </h2>
          <p className="text-xs text-slate-300 max-w-3xl leading-relaxed">
            Relatório de acompanhamento diário enviado pela operação Pibernat ao cliente PMI Foods, integrado à base BigQuery (FComex / Siscomex).
            Acompanhe o status do <strong>LPCO</strong>, canal de inspeção agropecuária (<strong>Vigiagro / MAPA</strong>) e as observações em tempo real.
          </p>
        </div>

        <div className="flex items-center gap-2.5 shrink-0">
          <button
            onClick={handleExportCsv}
            className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs shadow-lg shadow-emerald-600/30 transition-all flex items-center gap-2"
          >
            <Download className="w-4 h-4" />
            <span>Exportar Planilha de Follow (.csv)</span>
          </button>
        </div>
      </div>

      {/* ============================================================
       * CARDS DE KPIs DO FOLLOW
       * ============================================================ */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3.5">
        <div className="p-4 rounded-2xl bg-blue-950/40 border border-blue-800/60 space-y-1">
          <div className="flex items-center justify-between text-slate-400 text-xs">
            <span className="font-mono uppercase text-[10px] font-bold text-blue-400">Total em Follow</span>
            <ClipboardList className="w-4 h-4 text-blue-400" />
          </div>
          <div className="text-2xl font-black font-mono text-white">{kpis.total}</div>
          <p className="text-[11px] text-slate-300">Processos ativos no relatório</p>
        </div>

        <div className="p-4 rounded-2xl bg-emerald-950/40 border border-emerald-800/60 space-y-1">
          <div className="flex items-center justify-between text-slate-400 text-xs">
            <span className="font-mono uppercase text-[10px] font-bold text-emerald-400">LPCOs Deferidos</span>
            <CheckCircle2 className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="text-2xl font-black font-mono text-white">{kpis.deferidos}</div>
          <p className="text-[11px] text-slate-300">Aprovados pelo órgão anuente</p>
        </div>

        <div className="p-4 rounded-2xl bg-cyan-950/40 border border-cyan-800/60 space-y-1">
          <div className="flex items-center justify-between text-slate-400 text-xs">
            <span className="font-mono uppercase text-[10px] font-bold text-cyan-400">Coleta / Insp. Física</span>
            <ShieldCheck className="w-4 h-4 text-cyan-400" />
          </div>
          <div className="text-2xl font-black font-mono text-white">{kpis.inspecaoAmostra}</div>
          <p className="text-[11px] text-slate-300">Coleta de amostra ou vistoria</p>
        </div>

        <div className="p-4 rounded-2xl bg-indigo-950/40 border border-indigo-800/60 space-y-1">
          <div className="flex items-center justify-between text-slate-400 text-xs">
            <span className="font-mono uppercase text-[10px] font-bold text-indigo-400">Em Análise</span>
            <Clock className="w-4 h-4 text-indigo-400" />
          </div>
          <div className="text-2xl font-black font-mono text-white">{kpis.emAnalise}</div>
          <p className="text-[11px] text-slate-300">Aguardando parecer fiscal</p>
        </div>

        <div className="p-4 rounded-2xl bg-rose-950/40 border border-rose-800/60 space-y-1">
          <div className="flex items-center justify-between text-slate-400 text-xs">
            <span className="font-mono uppercase text-[10px] font-bold text-rose-400">Em Exigência</span>
            <AlertTriangle className="w-4 h-4 text-rose-400" />
          </div>
          <div className="text-2xl font-black font-mono text-white">{kpis.emExigencia}</div>
          <p className="text-[11px] text-slate-300">Com pendência a sanar</p>
        </div>
      </div>

      {/* ============================================================
       * FILTROS ESPECÍFICOS DO FOLLOW
       * ============================================================ */}
      <div className="p-4 rounded-2xl border shadow-xl space-y-3" style={{background:'var(--bg-card)', borderColor:'var(--border-base)'}}>
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-2 border-b" style={{borderColor:'var(--border-base)'}}>
          <div className="flex items-center gap-2">
            <Filter className="w-4 h-4 text-blue-400" />
            <span className="text-xs font-mono font-bold uppercase tracking-wider text-slate-300">
              Filtros do Follow Operacional
            </span>
          </div>

          <div className="flex items-center gap-2">
            {hasActiveFilters && (
              <button
                onClick={clearFilters}
                className="px-2.5 py-1 rounded-lg bg-rose-500/10 border border-rose-500/30 text-rose-300 hover:text-white text-[11px] font-mono font-bold transition-all flex items-center gap-1"
              >
                <X className="w-3 h-3" />
                <span>Limpar Filtros</span>
              </button>
            )}
            <span className="text-xs font-mono text-slate-400">
              Exibindo <strong className="text-white">{filteredRecords.length}</strong> de {enrichedFollowRecords.length}
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 text-xs">
          {/* Busca Textual */}
          <div>
            <label className="block text-[10px] font-mono uppercase text-slate-400 mb-1">Busca Rápida</label>
            <div className="relative">
              <input
                type="text"
                placeholder="PMI, Exportador, LPCO, Parecer..."
                value={busca}
                onChange={(e) => setBusca(e.target.value)}
                className="w-full pl-8 pr-3 py-1.5 rounded-xl bg-slate-950 border border-slate-700/80 text-slate-200 text-xs focus:outline-none focus:border-blue-500 placeholder-slate-500"
              />
              <Search className="w-3.5 h-3.5 text-slate-500 absolute left-2.5 top-2.5" />
            </div>
          </div>

          {/* Status LPCO */}
          <div>
            <label className="block text-[10px] font-mono uppercase text-slate-400 mb-1">Status LPCO</label>
            <select
              value={filtroStatusLpco}
              onChange={(e) => setFiltroStatusLpco(e.target.value)}
              className="w-full px-2.5 py-1.5 rounded-xl bg-slate-950 border border-slate-700/80 text-slate-200 text-xs focus:outline-none focus:border-blue-500"
            >
              <option value="TODOS">Todos os Status</option>
              {options.statuses.map(s => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
          </div>

          {/* Canal de Inspeção */}
          <div>
            <label className="block text-[10px] font-mono uppercase text-slate-400 mb-1">Canal de Inspeção</label>
            <select
              value={filtroCanalInspecao}
              onChange={(e) => setFiltroCanalInspecao(e.target.value)}
              className="w-full px-2.5 py-1.5 rounded-xl bg-slate-950 border border-slate-700/80 text-slate-200 text-xs focus:outline-none focus:border-blue-500"
            >
              <option value="TODOS">Todos os Canais</option>
              {options.canais.map(c => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </div>

          {/* Fronteira */}
          <div>
            <label className="block text-[10px] font-mono uppercase text-slate-400 mb-1">Fronteira</label>
            <select
              value={filtroFronteira}
              onChange={(e) => setFiltroFronteira(e.target.value)}
              className="w-full px-2.5 py-1.5 rounded-xl bg-slate-950 border border-slate-700/80 text-slate-200 text-xs focus:outline-none focus:border-blue-500"
            >
              <option value="TODOS">Todas as Fronteiras</option>
              {options.fronteiras.map(f => (
                <option key={f} value={f}>{f}</option>
              ))}
            </select>
          </div>

          {/* Exportador */}
          <div>
            <label className="block text-[10px] font-mono uppercase text-slate-400 mb-1">Exportador</label>
            <select
              value={filtroExportador}
              onChange={(e) => setFiltroExportador(e.target.value)}
              className="w-full px-2.5 py-1.5 rounded-xl bg-slate-950 border border-slate-700/80 text-slate-200 text-xs focus:outline-none focus:border-blue-500"
            >
              <option value="TODOS">Todos os Exportadores</option>
              {options.exportadores.map(exp => (
                <option key={exp} value={exp}>{exp}</option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* ============================================================
       * TABELA DE FOLLOW OPERACIONAL (IDÊNTICA À PLANILHA)
       * ============================================================ */}
      <div className="rounded-2xl border shadow-xl overflow-hidden" style={{background:'var(--bg-card)', borderColor:'var(--border-base)'}}>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="border-b font-mono text-[11px] uppercase tracking-wider text-slate-400" style={{borderColor:'var(--border-base)', background:'var(--bg-card-alt)'}}>
                <th className="py-3 px-3.5">PMI (Ref / PO)</th>
                <th className="py-3 px-3.5">Exportador</th>
                <th className="py-3 px-3.5">Fronteira</th>
                <th className="py-3 px-3.5">LPCO</th>
                <th className="py-3 px-3.5">Status LPCO</th>
                <th className="py-3 px-3.5">Canal Inspeção (MAPA)</th>
                <th className="py-3 px-3.5">Reg. LPCO</th>
                <th className="py-3 px-3.5">Chegada</th>
                <th className="py-3 px-3.5">Liberação</th>
                <th className="py-3 px-3.5">Saída</th>
                <th className="py-3 px-3.5 min-w-[280px]">Status / Parecer Operacional Pibernat</th>
                <th className="py-3 px-3.5 text-center">Ficha BigQuery</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60 font-sans">
              {filteredRecords.length === 0 ? (
                <tr>
                  <td colSpan={12} className="py-12 text-center text-slate-400 font-mono text-xs">
                    Nenhum registro de follow encontrado para os filtros selecionados.
                  </td>
                </tr>
              ) : (
                filteredRecords.map((item, idx) => (
                  <tr
                    key={idx}
                    className="hover:bg-slate-800/40 transition-colors group cursor-pointer"
                    onClick={() => {
                      if (item.matchedProcess && onSelectProcess) {
                        onSelectProcess(item.matchedProcess);
                      }
                    }}
                  >
                    {/* Ref PMI */}
                    <td className="py-3 px-3.5 font-mono font-bold text-white group-hover:text-blue-400 transition-colors">
                      <div className="flex items-center gap-1.5">
                        <Truck className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                        <span>{item.refPmiOriginal}</span>
                      </div>
                    </td>

                    {/* Exportador */}
                    <td className="py-3 px-3.5 font-bold text-slate-200 max-w-[170px] truncate" title={item.exportador}>
                      {item.exportador}
                    </td>

                    {/* Fronteira */}
                    <td className="py-3 px-3.5 font-medium text-slate-300">
                      <span className="inline-flex items-center gap-1">
                        <MapPin className="w-3 h-3 text-blue-400 shrink-0" />
                        <span>{item.fronteira}</span>
                      </span>
                    </td>

                    {/* LPCO */}
                    <td className="py-3 px-3.5 font-mono text-slate-300 text-[11px]">
                      {item.lpco || "-"}
                    </td>

                    {/* Status LPCO */}
                    <td className="py-3 px-3.5">
                      <span className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded border whitespace-nowrap ${
                        item.statusLpco === 'DEFERIDO' ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40' :
                        item.statusLpco === 'INSPEÇÃO FISICA' ? 'bg-amber-500/20 text-amber-300 border-amber-500/40' :
                        item.statusLpco === 'EM EXIGENCIA' ? 'bg-rose-500/20 text-rose-300 border-rose-500/40' :
                        'bg-blue-500/20 text-blue-300 border-blue-500/40'
                      }`}>
                        {item.statusLpco || "EM ANÁLISE"}
                      </span>
                    </td>

                    {/* Canal de Inspeção */}
                    <td className="py-3 px-3.5">
                      <span className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded border whitespace-nowrap ${
                        item.canalInspecao === 'COLETA DE AMOSTRA' ? 'bg-cyan-500/20 text-cyan-300 border-cyan-500/40' :
                        item.canalInspecao === 'CONF FISICA' ? 'bg-amber-500/20 text-amber-300 border-amber-500/40' :
                        item.canalInspecao === 'CONF DOCUMENTAL' ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40' :
                        'bg-purple-500/20 text-purple-300 border-purple-500/40'
                      }`}>
                        {item.canalInspecao || "EM ANÁLISE"}
                      </span>
                    </td>

                    {/* Registro LPCO */}
                    <td className="py-3 px-3.5 font-mono text-[11px] text-slate-400">
                      {item.registroLpco || "-"}
                    </td>

                    {/* Data Chegada */}
                    <td className="py-3 px-3.5 font-mono text-[11px] text-slate-300">
                      {item.dataChegada || "-"}
                    </td>

                    {/* Liberação */}
                    <td className="py-3 px-3.5 font-mono text-[11px] text-slate-400">
                      {item.liberacao || "-"}
                    </td>

                    {/* Saída */}
                    <td className="py-3 px-3.5 font-mono text-[11px] text-slate-400">
                      {item.saida || "-"}
                    </td>

                    {/* Status / Parecer Operacional */}
                    <td className="py-3 px-3.5">
                      <div className="flex items-start gap-1.5 p-2 rounded-lg bg-slate-900/80 border border-slate-800">
                        <MessageSquare className="w-3.5 h-3.5 text-indigo-400 shrink-0 mt-0.5" />
                        <span className="text-[11px] font-medium text-slate-200 leading-snug">
                          {item.parecerOperacional || "Sem observações"}
                        </span>
                      </div>
                    </td>

                    {/* Ações / Match BigQuery */}
                    <td className="py-3 px-3.5 text-center">
                      {item.matchedProcess ? (
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            if (onSelectProcess) onSelectProcess(item.matchedProcess!);
                          }}
                          className="px-2.5 py-1 rounded-lg bg-blue-600/20 hover:bg-blue-600 text-blue-300 hover:text-white border border-blue-500/40 text-[10px] font-mono font-bold transition-all flex items-center gap-1 mx-auto shadow-sm"
                          title={`Ver Ficha Pibernat ${item.matchedProcess.numeroProcesso}`}
                        >
                          <Eye className="w-3 h-3" />
                          <span>{item.matchedProcess.numeroProcesso.split(" ")[0]}</span>
                        </button>
                      ) : (
                        <span className="text-[10px] font-mono text-slate-500">
                          -
                        </span>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

    </div>
  );
}
