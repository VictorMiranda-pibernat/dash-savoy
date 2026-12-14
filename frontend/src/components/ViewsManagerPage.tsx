import React, { useState } from "react";
import { 
  Database, 
  Layers, 
  GitMerge, 
  BarChart3, 
  CheckCircle2, 
  Search, 
  Table, 
  ArrowRight, 
  ExternalLink, 
  RefreshCw, 
  ShieldCheck, 
  Sliders, 
  Info,
  Clock,
  Sparkles,
  Link2,
  FileCode2,
  ChevronRight,
  Filter
} from "lucide-react";
import type { ConnectedDataSource, DataSourceRelation, MetricMapping, SavoySlaRule, SavoyArmazenagemRule } from "../types";

interface ViewsManagerPageProps {
  views: ConnectedDataSource[];
  relacionamentos: DataSourceRelation[];
  metricMappings: MetricMapping[];
  slaRules?: SavoySlaRule[];
  armazenagemRules?: SavoyArmazenagemRule[];
  onBackToDashboard?: () => void;
}

export const ViewsManagerPage: React.FC<ViewsManagerPageProps> = ({
  views,
  relacionamentos,
  metricMappings,
  slaRules = [],
  armazenagemRules = [],
  onBackToDashboard
}) => {
  const [activeTab, setActiveTab] = useState<"fontes" | "mesclagens" | "metricas" | "sla" | "armazenagem">("fontes");
  const [selectedFase, setSelectedFase] = useState<string>("TODAS");
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedView, setSelectedView] = useState<ConnectedDataSource | null>(null);

  // Filtra as views conforme busca
  const filteredViews = views.filter(v => 
    v.tabela.toLowerCase().includes(searchTerm.toLowerCase()) ||
    v.dataset.toLowerCase().includes(searchTerm.toLowerCase()) ||
    v.descricao.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // Filtra métricas conforme busca
  const filteredMetrics = metricMappings.filter(m =>
    m.metrica.toLowerCase().includes(searchTerm.toLowerCase()) ||
    m.painel.toLowerCase().includes(searchTerm.toLowerCase()) ||
    m.viewsUtilizadas.some(v => v.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  return (
    <div className="space-y-6 animate-fadeIn pb-16">
      {/* HEADER DA PÁGINA (ESTILO LOOKER STUDIO) */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl relative overflow-hidden">
        <div className="absolute top-0 right-0 w-96 h-96 bg-amber-500/5 rounded-full blur-3xl pointer-events-none" />
        
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <div className="flex items-center gap-2">
              <span className="px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider rounded-full bg-amber-500/10 text-amber-400 border border-amber-500/20 flex items-center gap-1.5">
                <Database className="w-3 h-3 text-amber-400" />
                Google BigQuery Hub & Looker Studio
              </span>
              <span className="px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 flex items-center gap-1">
                <CheckCircle2 className="w-3 h-3 text-emerald-400" />
                7 Views Conectadas (Savoy)
              </span>
            </div>
            <h1 className="text-2xl font-black text-white tracking-tight flex items-center gap-2">
              Gestor de Views & Fontes de Dados Conectadas
            </h1>
            <p className="text-xs text-slate-400 max-w-3xl">
              Painel central de governança das 7 fontes BigQuery da <strong className="text-amber-300">Savoy Indústria de Cosméticos</strong> no projeto <code className="text-slate-300 bg-slate-950 px-1.5 py-0.5 rounded text-[11px]">warehouse-pibernat</code>. Exibe conexões ativas, matriz de mesclagens (joins) e mapeamento exato de métricas.
            </p>
          </div>

          <div className="flex items-center gap-2.5">
            {onBackToDashboard && (
              <button
                onClick={onBackToDashboard}
                className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold rounded-xl transition border border-slate-700 flex items-center gap-1.5"
              >
                ← Voltar ao Farol
              </button>
            )}
            <a
              href="https://console.cloud.google.com/bigquery?project=warehouse-pibernat"
              target="_blank"
              rel="noreferrer"
              className="px-4 py-2 bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-black rounded-xl transition shadow-lg shadow-amber-500/20 flex items-center gap-1.5"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              Abrir no BigQuery Console
            </a>
          </div>
        </div>

        {/* NAVEGAÇÃO DE ABAS INTERNAS */}
        <div className="flex flex-wrap items-center gap-2 pt-6 mt-6 border-t border-slate-800/80">
          <button
            onClick={() => setActiveTab("fontes")}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition flex items-center gap-2 ${
              activeTab === "fontes"
                ? "bg-amber-500/20 text-amber-300 border border-amber-500/30 shadow-sm"
                : "text-slate-400 hover:text-slate-200 hover:bg-slate-800/50"
            }`}
          >
            <Database className="w-3.5 h-3.5" />
            1. Fontes Conectadas ({views.length})
          </button>

          <button
            onClick={() => setActiveTab("mesclagens")}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition flex items-center gap-2 ${
              activeTab === "mesclagens"
                ? "bg-amber-500/20 text-amber-300 border border-amber-500/30 shadow-sm"
                : "text-slate-400 hover:text-slate-200 hover:bg-slate-800/50"
            }`}
          >
            <GitMerge className="w-3.5 h-3.5" />
            2. Mesclagens & Relações (Joins)
          </button>

          <button
            onClick={() => setActiveTab("metricas")}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition flex items-center gap-2 ${
              activeTab === "metricas"
                ? "bg-amber-500/20 text-amber-300 border border-amber-500/30 shadow-sm"
                : "text-slate-400 hover:text-slate-200 hover:bg-slate-800/50"
            }`}
          >
            <BarChart3 className="w-3.5 h-3.5" />
            3. Matriz de Métricas ({metricMappings.length})
          </button>

          <button
            onClick={() => setActiveTab("sla")}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition flex items-center gap-2 ${
              activeTab === "sla"
                ? "bg-amber-500/20 text-amber-300 border border-amber-500/30 shadow-sm"
                : "text-slate-400 hover:text-slate-200 hover:bg-slate-800/50"
            }`}
          >
            <Clock className="w-3.5 h-3.5 text-amber-400" />
            4. Regras de SLA Savoy ({slaRules.length})
          </button>

          <button
            onClick={() => setActiveTab("armazenagem")}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition flex items-center gap-2 ${
              activeTab === "armazenagem"
                ? "bg-amber-500/20 text-amber-300 border border-amber-500/30 shadow-sm"
                : "text-slate-400 hover:text-slate-200 hover:bg-slate-800/50"
            }`}
          >
            <Layers className="w-3.5 h-3.5 text-cyan-400" />
            5. Períodos de Armazenagem ({armazenagemRules.length})
          </button>

          <div className="ml-auto w-full sm:w-auto mt-2 sm:mt-0">
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Filtrar views, campos ou métricas..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full sm:w-64 pl-9 pr-3 py-1.5 bg-slate-950 border border-slate-800 rounded-lg text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-amber-500"
              />
            </div>
          </div>
        </div>
      </div>

      {/* ABA 1: FONTES DE DADOS CONECTADAS (7 VIEWS BIGQUERY) */}
      {activeTab === "fontes" && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredViews.map((v, idx) => (
              <div
                key={v.id}
                onClick={() => setSelectedView(v)}
                className="bg-slate-900 border border-slate-800 hover:border-amber-500/40 rounded-2xl p-5 transition-all duration-200 hover:shadow-xl cursor-pointer group flex flex-col justify-between"
              >
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <div className="w-8 h-8 rounded-lg bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-400 font-mono text-xs font-bold">
                        0{idx + 1}
                      </div>
                      <div>
                        <span className="text-[10px] font-mono text-slate-400 block">
                          {v.projeto}.{v.dataset}
                        </span>
                        <h3 className="text-sm font-black text-white group-hover:text-amber-300 transition break-all">
                          {v.tabela}
                        </h3>
                      </div>
                    </div>
                    <span className="px-2 py-0.5 text-[9px] font-bold rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                      ATIVA
                    </span>
                  </div>

                  <p className="text-xs text-slate-400 line-clamp-3 leading-relaxed">
                    {v.descricao}
                  </p>
                </div>

                <div className="pt-4 mt-4 border-t border-slate-800/80 space-y-2">
                  <div className="flex items-center justify-between text-[11px] text-slate-400">
                    <span>Chave Primária:</span>
                    <code className="text-amber-300 font-mono font-bold bg-slate-950 px-1.5 py-0.5 rounded">
                      {v.chavePrimaria}
                    </code>
                  </div>

                  <div className="flex items-center justify-between text-[11px] text-slate-400">
                    <span>Métricas Alimentadas:</span>
                    <span className="font-bold text-slate-200">
                      {v.metricasAlimentadas.length} indicadores
                    </span>
                  </div>

                  <div className="pt-2 flex justify-end">
                    <span className="text-[11px] font-bold text-amber-400 group-hover:translate-x-0.5 transition flex items-center gap-1">
                      Ver Esquema & Métricas <ChevronRight className="w-3.5 h-3.5" />
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* PAINEL DE DETALHES DA VIEW SELECIONADA */}
          {selectedView && (
            <div className="bg-slate-900 border border-amber-500/30 rounded-2xl p-6 shadow-2xl relative">
              <div className="flex items-start justify-between gap-4 mb-4">
                <div>
                  <span className="text-[10px] font-mono text-amber-400 uppercase tracking-wider block">
                    Ficha de Detalhe da Fonte Conectada
                  </span>
                  <h2 className="text-lg font-black text-white">
                    {selectedView.tableId}
                  </h2>
                  <p className="text-xs text-slate-400 mt-1">
                    {selectedView.descricao}
                  </p>
                </div>
                <button
                  onClick={() => setSelectedView(null)}
                  className="px-3 py-1 bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-bold rounded-lg"
                >
                  Fechar
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-4 border-t border-slate-800 text-xs">
                <div className="bg-slate-950 p-4 rounded-xl border border-slate-800">
                  <span className="text-slate-500 block mb-1 font-bold">Chave Primária</span>
                  <code className="text-amber-300 font-mono font-bold text-sm">
                    {selectedView.chavePrimaria}
                  </code>
                </div>
                <div className="bg-slate-950 p-4 rounded-xl border border-slate-800">
                  <span className="text-slate-500 block mb-1 font-bold">Chaves Estrangeiras (Joins)</span>
                  <div className="flex flex-wrap gap-1 mt-1">
                    {selectedView.chavesEstrangeiras.map(c => (
                      <code key={c} className="text-cyan-300 font-mono bg-slate-900 px-1.5 py-0.5 rounded border border-slate-800">
                        {c}
                      </code>
                    ))}
                  </div>
                </div>
                <div className="bg-slate-950 p-4 rounded-xl border border-slate-800">
                  <span className="text-slate-500 block mb-1 font-bold">Tipo da Fonte</span>
                  <span className="text-emerald-400 font-bold block">{selectedView.tipo}</span>
                  <span className="text-[11px] text-slate-400">Google BigQuery (southamerica-east1)</span>
                </div>
              </div>

              <div className="mt-4 pt-4 border-t border-slate-800">
                <h4 className="text-xs font-bold text-slate-300 uppercase tracking-wider mb-2">
                  Métricas & Componentes do Dashboard que utilizam esta Fonte:
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {selectedView.metricasAlimentadas.map((m, i) => (
                    <div key={i} className="flex items-center gap-2 text-xs text-slate-300 bg-slate-950/60 p-2.5 rounded-lg border border-slate-800">
                      <span className="w-1.5 h-1.5 rounded-full bg-amber-400" />
                      <span>{m}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* ABA 2: MAPA DE MESCLAGENS & RELAÇÕES (ESTILO LOOKER STUDIO) */}
      {activeTab === "mesclagens" && (
        <div className="space-y-6">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6">
            <div className="max-w-2xl mb-6">
              <h2 className="text-base font-black text-white flex items-center gap-2">
                <GitMerge className="w-4 h-4 text-amber-400" />
                Diagrama de Mesclagens de Dados (Looker Studio Joined Sources)
              </h2>
              <p className="text-xs text-slate-400 mt-1">
                Visualização de como as 7 views do BigQuery se unem para construir a visão 360° do processo de importação da Savoy, combinando o histórico aduaneiro FCOMEX com o acompanhamento operacional BPM.
              </p>
            </div>

            <div className="space-y-4">
              {relacionamentos.map((rel, idx) => (
                <div
                  key={rel.id}
                  className="bg-slate-950 border border-slate-800 rounded-xl p-5 hover:border-slate-700 transition"
                >
                  <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                    <div className="flex flex-wrap items-center gap-3">
                      <span className="px-2.5 py-1 text-xs font-black font-mono rounded-lg bg-blue-500/10 text-blue-300 border border-blue-500/20">
                        {rel.fonteOrigem}
                      </span>

                      <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-500/10 border border-amber-500/20 text-amber-300 text-[11px] font-bold">
                        <GitMerge className="w-3 h-3" />
                        <span>{rel.tipoJoin}</span>
                        <span className="text-slate-500 font-mono">({rel.cardinalidade})</span>
                      </div>

                      <span className="px-2.5 py-1 text-xs font-black font-mono rounded-lg bg-emerald-500/10 text-emerald-300 border border-emerald-500/20">
                        {rel.fonteDestino}
                      </span>
                    </div>

                    <div className="flex items-center gap-2">
                      <span className="text-[11px] text-slate-400">Chaves de Ligação:</span>
                      {rel.chaves.map((k, ki) => (
                        <div key={ki} className="flex items-center gap-1 bg-slate-900 px-2.5 py-1 rounded-lg border border-slate-800 text-[11px] font-mono">
                          <span className="text-blue-400 font-bold">{k.campoOrigem}</span>
                          <span className="text-slate-500">=</span>
                          <span className="text-emerald-400 font-bold">{k.campoDestino}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  <p className="text-xs text-slate-400 mt-3 pt-3 border-t border-slate-900 leading-relaxed">
                    <strong className="text-slate-300">Regra de Negócio:</strong> {rel.descricao}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ABA 3: MATRIZ DE MÉTRICAS & PAINÉIS */}
      {activeTab === "metricas" && (
        <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-xl">
          <div className="p-6 border-b border-slate-800">
            <h2 className="text-base font-black text-white flex items-center gap-2">
              <BarChart3 className="w-4 h-4 text-amber-400" />
              Matriz de Governança: Métrica × Fonte BigQuery × Regra de Cálculo
            </h2>
            <p className="text-xs text-slate-400 mt-1">
              Rastreabilidade ponta a ponta: saiba exatamente qual tabela e quais colunas do BigQuery alimentam cada indicador, gráfico e card do Dashboard Savoy.
            </p>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-950 text-slate-400 text-[11px] uppercase tracking-wider border-b border-slate-800 font-mono">
                  <th className="py-3 px-4">Indicador / Métrica</th>
                  <th className="py-3 px-4">Painel / Componente</th>
                  <th className="py-3 px-4">Fontes Conectadas (Views)</th>
                  <th className="py-3 px-4">Campos do BigQuery</th>
                  <th className="py-3 px-4">Fórmula / Regra de Agregação</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800 text-xs">
                {filteredMetrics.map((m, i) => (
                  <tr key={i} className="hover:bg-slate-800/40 transition">
                    <td className="py-3.5 px-4 font-bold text-white whitespace-nowrap">
                      {m.metrica}
                    </td>
                    <td className="py-3.5 px-4 text-slate-300">
                      <span className="px-2 py-0.5 rounded bg-slate-950 border border-slate-800 text-[11px]">
                        {m.painel}
                      </span>
                    </td>
                    <td className="py-3.5 px-4">
                      <div className="flex flex-wrap gap-1">
                        {m.viewsUtilizadas.map((v, vi) => (
                          <span key={vi} className="px-2 py-0.5 rounded bg-blue-500/10 text-blue-300 border border-blue-500/20 text-[10px] font-mono">
                            {v}
                          </span>
                        ))}
                      </div>
                    </td>
                    <td className="py-3.5 px-4">
                      <div className="flex flex-wrap gap-1 font-mono text-[11px]">
                        {m.camposUtilizados.map((c, ci) => (
                          <span key={ci} className="text-amber-300 bg-slate-950 px-1.5 py-0.5 rounded border border-slate-800">
                            {c}
                          </span>
                        ))}
                      </div>
                    </td>
                    <td className="py-3.5 px-4 font-mono text-[11px] text-slate-400 max-w-xs truncate" title={m.regraCalculo}>
                      {m.regraCalculo}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ABA 4: REGRAS DE SLA OFICIAIS SAVOY */}
      {activeTab === "sla" && (
        <div className="space-y-6">
          <div className="bg-slate-900/60 border border-slate-800/80 rounded-2xl p-6 backdrop-blur-md">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div>
                <h3 className="text-base font-bold text-white flex items-center gap-2">
                  <Clock className="w-4 h-4 text-amber-400" />
                  Matriz Operacional de SLAs e Prazos Savoy (39 Regras)
                </h3>
                <p className="text-xs text-slate-400 mt-1">
                  Diretrizes extraídas da planilha operacional oficial da Savoy: critérios de início, término, semáforos e regras condicionais de exclusão.
                </p>
              </div>

              {/* Filtro por Fase Operacional */}
              <div className="flex items-center gap-2">
                <span className="text-xs text-slate-400 font-semibold">Fase:</span>
                <select
                  value={selectedFase}
                  onChange={(e) => setSelectedFase(e.target.value)}
                  className="bg-slate-950 border border-slate-800 text-xs text-slate-200 rounded-lg px-3 py-1.5 focus:outline-none focus:border-amber-500"
                >
                  <option value="TODAS">Todas as Fases ({slaRules.length})</option>
                  <option value="Prontidão">1. Prontidão</option>
                  <option value="Pré Alerta">2. Pré Alerta</option>
                  <option value="Trânsito Internacional">3. Trânsito Internacional</option>
                  <option value="Desova">4. Desova</option>
                  <option value="Gestão Aduaneira">5. Gestão Aduaneira</option>
                  <option value="Entrega da Carga">6. Entrega da Carga</option>
                  <option value="Conclusão">7. Conclusão / Faturamento</option>
                </select>
              </div>
            </div>

            <div className="overflow-x-auto mt-6">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-950 text-slate-400 text-[11px] uppercase tracking-wider border-b border-slate-800 font-mono">
                    <th className="py-3 px-3">#</th>
                    <th className="py-3 px-4">Fase Savoy</th>
                    <th className="py-3 px-4">Métrica de Controle</th>
                    <th className="py-3 px-3 text-center text-emerald-400">No Prazo</th>
                    <th className="py-3 px-3 text-center text-amber-400">Atenção</th>
                    <th className="py-3 px-3 text-center text-orange-400">Alerta</th>
                    <th className="py-3 px-3 text-center text-rose-400">Atraso</th>
                    <th className="py-3 px-4">Início (Gatilho)</th>
                    <th className="py-3 px-4">Final (Conclusão)</th>
                    <th className="py-3 px-4">Regra Condicional</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60 text-xs font-sans">
                  {slaRules
                    .filter(r => {
                      if (selectedFase === "TODAS") return true;
                      const fase = (r.fase_bi || r.fase_fluig || "").toLowerCase();
                      return fase.includes(selectedFase.toLowerCase());
                    })
                    .filter(r => {
                      if (!searchTerm) return true;
                      const term = searchTerm.toLowerCase();
                      return (
                        r.metrica.toLowerCase().includes(term) ||
                        (r.inicio && r.inicio.toLowerCase().includes(term)) ||
                        (r.fim && r.fim.toLowerCase().includes(term)) ||
                        (r.condicional && r.condicional.toLowerCase().includes(term))
                      );
                    })
                    .map((r, idx) => (
                      <tr key={idx} className="hover:bg-slate-800/40 transition">
                        <td className="py-3 px-3 font-mono text-slate-500 text-[11px]">
                          {r.linha}
                        </td>
                        <td className="py-3 px-4">
                          <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-500/10 text-amber-300 border border-amber-500/20 whitespace-nowrap">
                            {r.fase_bi || r.fase_fluig || "Operação"}
                          </span>
                        </td>
                        <td className="py-3 px-4 font-bold text-white">
                          {r.metrica}
                          {r.observacao && (
                            <div className="text-[10px] text-slate-400 font-normal mt-0.5">
                              {r.observacao}
                            </div>
                          )}
                        </td>
                        <td className="py-3 px-3 text-center font-mono text-[11px] text-emerald-300 bg-emerald-950/20 font-semibold rounded">
                          {r.faixas.no_prazo || "-"}
                        </td>
                        <td className="py-3 px-3 text-center font-mono text-[11px] text-amber-300 bg-amber-950/20 font-semibold rounded">
                          {r.faixas.atencao || "-"}
                        </td>
                        <td className="py-3 px-3 text-center font-mono text-[11px] text-orange-300 bg-orange-950/20 font-semibold rounded">
                          {r.faixas.alerta || "-"}
                        </td>
                        <td className="py-3 px-3 text-center font-mono text-[11px] text-rose-300 bg-rose-950/20 font-semibold rounded">
                          {r.faixas.atraso || "-"}
                        </td>
                        <td className="py-3 px-4 font-mono text-[11px] text-slate-300">
                          {r.inicio || "-"}
                        </td>
                        <td className="py-3 px-4 font-mono text-[11px] text-slate-300">
                          {r.fim || "-"}
                        </td>
                        <td className="py-3 px-4 text-[11px] text-slate-400 max-w-xs">
                          {r.condicional ? (
                            <span className="text-amber-200/80 bg-amber-950/30 px-2 py-0.5 rounded border border-amber-900/40 inline-block">
                              {r.condicional}
                            </span>
                          ) : (
                            <span className="text-slate-600 font-mono">-</span>
                          )}
                        </td>
                      </tr>
                    ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* ABA 5: PERÍODOS DE ARMAZENAGEM SAVOY */}
      {activeTab === "armazenagem" && (
        <div className="space-y-6">
          <div className="bg-slate-900/60 border border-slate-800/80 rounded-2xl p-6 backdrop-blur-md">
            <h3 className="text-base font-bold text-white flex items-center gap-2">
              <Layers className="w-4 h-4 text-cyan-400" />
              Tabela de Períodos e Prazos de Armazenagem Savoy
            </h3>
            <p className="text-xs text-slate-400 mt-1">
              Prazos de tolerância e cortes por período de armazenagem conforme modalidade de transporte e recinto aduaneiro.
            </p>

            <div className="overflow-x-auto mt-6">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-950 text-slate-400 text-[11px] uppercase tracking-wider border-b border-slate-800 font-mono">
                    <th className="py-3 px-4">Modal de Transporte</th>
                    <th className="py-3 px-4">Recinto / Tipo</th>
                    <th className="py-3 px-3 text-center">1º Período</th>
                    <th className="py-3 px-3 text-center">2º Período</th>
                    <th className="py-3 px-3 text-center">3º Período</th>
                    <th className="py-3 px-3 text-center">4º Período</th>
                    <th className="py-3 px-3 text-center">5º Período</th>
                    <th className="py-3 px-3 text-center">6º Período</th>
                    <th className="py-3 px-3 text-center">7º Período</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800 text-xs">
                  {armazenagemRules.map((arm, idx) => (
                    <tr key={idx} className="hover:bg-slate-800/40 transition">
                      <td className="py-3.5 px-4 font-bold text-white flex items-center gap-2">
                        <span className="w-2 h-2 rounded-full bg-cyan-400"></span>
                        {arm.modal}
                      </td>
                      <td className="py-3.5 px-4 font-mono font-semibold text-amber-300">
                        {arm.recinto}
                      </td>
                      {arm.periodos_dias.map((p, pIdx) => (
                        <td key={pIdx} className="py-3.5 px-3 text-center font-mono text-[11px] text-slate-200 bg-slate-950/40 font-semibold">
                          {typeof p === 'number' ? `${p} dias` : p}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

