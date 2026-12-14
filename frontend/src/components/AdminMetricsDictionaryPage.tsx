import React, { useState } from "react";
import { 
  ArrowLeft, 
  BookOpen, 
  CheckCircle2, 
  Clock, 
  AlertTriangle, 
  FileText, 
  Search, 
  Database, 
  Layers, 
  BarChart3, 
  ShieldCheck,
  Calendar,
  RefreshCw,
  Info,
  Filter
} from "lucide-react";
import type { Language } from "../i18n";

interface AdminMetricsDictionaryPageProps {
  onBack: () => void;
  language?: Language;
}

interface MetricaFichaTecnica {
  id: string;
  titulo: string;
  categoria: "Volumetria" | "Parametrização" | "Lead Time" | "Follow Operacional" | "Conformidade";
  camposUtilizados: string;
  formula: string;
  indexador: string;
  slaMeta: string;
  filtro: string;
  comentario: string;
  origemBigQuery: string;
  exemploOperacional?: string;
}

export function AdminMetricsDictionaryPage({ onBack, language = "pt" }: AdminMetricsDictionaryPageProps) {
  const [searchTerm, setSearchTerm] = useState("");
  const [filtroCategoria, setFiltroCategoria] = useState<string>("ALL");
  const isEs = language === "es";

  // Catálogo completo de métricas estruturadas no padrão oficial acordado com o cliente
  const metricas: MetricaFichaTecnica[] = [
    {
      id: "M00",
      titulo: "MÉTRICA EXEMPLO (VOLUMETRIA POR MODAL)",
      categoria: "Volumetria",
      camposUtilizados: "Modal; Processos;",
      formula: "Processos / Modal",
      indexador: "Data de desembaraço (IM0028_PROCESSO_DESEMBARACADO)",
      slaMeta: "Sem SLA (Painel de KPI & Volumetria acordado com Savoy Indústria de Cosméticos)",
      filtro: "Por modal (Rodoviário, Marítimo, Aéreo, Entrada/Saída Ficta)",
      comentario: "Frequência de atualização da base: 1x por dia (Carga diária automática BigQuery via view Savoy_FCOMEX_IMPO).",
      origemBigQuery: "VIA_DE_TRANSPORTE, NUMERO, IM0028_PROCESSO_DESEMBARACADO",
      exemploOperacional: "Consolida o total de despachos desembaraçados segregados por modal de transporte internacional."
    },
    {
      id: "M01",
      titulo: "VOLUMETRIA MENSAL DE IMPORTAÇÃO",
      categoria: "Volumetria",
      camposUtilizados: "Data de desembaraço; Processos; Ref Savoy; Filial;",
      formula: "COUNT(DISTINCT NUMERO) agrupado por Mês/Ano da Data de Desembaraço",
      indexador: "Data de desembaraço",
      slaMeta: "Sem SLA vinculado",
      filtro: "Por Mês/Ano, Por Modal, Por Porto/Fronteira, Por Filial Pibernat",
      comentario: "Indexador oficial por Data de Desembaraço (IM0028) ou Registro da DI (IM0023). Atualização da base 1x por dia.",
      origemBigQuery: "IM0028_PROCESSO_DESEMBARACADO, NUMERO, REF_Savoy, FILIAL",
      exemploOperacional: "Acompanhamento da evolução mensal do fluxo de importação da Savoy Indústria de Cosméticos."
    },
    {
      id: "M02",
      titulo: "PARAMETRIZAÇÃO & TAXA DE CANAL VERDE RFB",
      categoria: "Parametrização",
      camposUtilizados: "Canal RFB; Situação DI; Data de desembaraço; Processos;",
      formula: "(Processos Canal Verde / Total Processos Parametrizados) * 100",
      indexador: "Data de desembaraço",
      slaMeta: "Sem SLA (Acompanhamento estatístico da aduana)",
      filtro: "Por canal (Verde, Amarelo, Vermelho), Por Porto/Fronteira",
      comentario: "Desembaraço 100% automático no Siscomex. Histórico registrado com 98.7% de Canal Verde. Atualização 1x por dia.",
      origemBigQuery: "CANAL, DI_SITUACAO, IM0028_PROCESSO_DESEMBARACADO",
      exemploOperacional: "Mede a assertividade fiscal e conformidade documental das declarações perante a Receita Federal."
    },
    {
      id: "M03",
      titulo: "MODAIS & VOLUMES AVERBADOS (CRT, BL, AWB, MIC)",
      categoria: "Volumetria",
      camposUtilizados: "Modal; Conhecimento Transporte; CE Mercante / MIC; Processos;",
      formula: "(Processos com Conhecimento Averbado / Total de Processos do Modal) * 100",
      indexador: "Data de desembaraço",
      slaMeta: "Sem SLA",
      filtro: "Por modal (Rodoviário, Marítimo, Aéreo)",
      comentario: "Averbação no Rodoviário via CRT e MIC/DTA na fronteira; Marítimo via CE Mercante e BL; Aéreo via AWB/Mantra. Atualização 1x por dia.",
      origemBigQuery: "VIA_DE_TRANSPORTE, CONHECIMENTO, CE_MERCANTE_MIC",
      exemploOperacional: "Garante o controle de emissão dos títulos de transporte e formalização dos manifestos de carga."
    },
    {
      id: "M04",
      titulo: "LEAD TIME DE TRÂNSITO INTERNACIONAL",
      categoria: "Lead Time",
      camposUtilizados: "Data de embarque (IM0013); Data de chegada (IM0015); Modal;",
      formula: "IM0015_DATA_CHEGADA - IM0013_DATA_EMBARQUE (em dias corridos)",
      indexador: "Data de desembaraço",
      slaMeta: "Sem SLA",
      filtro: "Por modal, Por país de origem (Argentina, Uruguai, Paraguai, etc.)",
      comentario: "Trânsito médio no modal rodoviário: 2 a 4 dias corridos. Atualização da base 1x por dia.",
      origemBigQuery: "IM0013_DATA_EMBARQUE, IM0015_DATA_CHEGADA",
      exemploOperacional: "Mede o tempo decorrido desde o carregamento na fábrica no exterior até a apresentação na fronteira."
    },
    {
      id: "M05",
      titulo: "LEAD TIME DE REGISTRO DA DECLARAÇÃO (DI / DUIMP)",
      categoria: "Lead Time",
      camposUtilizados: "Data de chegada (IM0015); Data de registro da DI (IM0023);",
      formula: "IM0023_REGISTRO_DA_DI - IM0015_DATA_CHEGADA (em dias corridos)",
      indexador: "Data de desembaraço",
      slaMeta: "Sem SLA",
      filtro: "Por porto/fronteira, Por tipo de documento (DI vs DUIMP)",
      comentario: "Tempo entre a presença da carga no recinto e a transmissão da declaração no Siscomex. Atualização 1x por dia.",
      origemBigQuery: "IM0015_DATA_CHEGADA, IM0023_REGISTRO_DA_DI",
      exemploOperacional: "Avalia a agilidade da conferência documental prévia para registro da DI/DUIMP."
    },
    {
      id: "M06",
      titulo: "LEAD TIME DE DESEMBARAÇO ADUANEIRO",
      categoria: "Lead Time",
      camposUtilizados: "Data de registro da DI (IM0023); Data de desembaraço (IM0028); Canal RFB;",
      formula: "IM0028_PROCESSO_DESEMBARACADO - IM0023_REGISTRO_DA_DI (em dias corridos)",
      indexador: "Data de desembaraço",
      slaMeta: "Sem SLA",
      filtro: "Por canal RFB (Verde = D+0, Amarelo = 3-5d), Por recinto alfandegado",
      comentario: "Tempo de conferência e desembaraço pela Receita Federal. Atualização da base 1x por dia.",
      origemBigQuery: "IM0023_REGISTRO_DA_DI, IM0028_PROCESSO_DESEMBARACADO, CANAL",
      exemploOperacional: "Mede o intervalo de tempo sob custódia da fiscalização da Receita Federal."
    },
    {
      id: "M07",
      titulo: "LEAD TIME TOTAL PONTA A PONTA (EMBARQUE ATÉ SAÍDA RECINTO)",
      categoria: "Lead Time",
      camposUtilizados: "Data de embarque (IM0013); Data de saída do recinto (IM0036);",
      formula: "IM0036_SAIDA_RECINTO_ALFANDEGA - IM0013_DATA_EMBARQUE (em dias corridos)",
      indexador: "Data de desembaraço",
      slaMeta: "Sem SLA",
      filtro: "Por modal, Por porto/fronteira, Por produto",
      comentario: "Lead time completo do ciclo logístico e aduaneiro. Média geral histórica: 5.5 dias. Atualização 1x por dia.",
      origemBigQuery: "IM0013_DATA_EMBARQUE, IM0036_SAIDA_RECINTO_ALFANDEGA",
      exemploOperacional: "Indicador macro da velocidade da supply chain de importação da Savoy Indústria de Cosméticos."
    },
    {
      id: "M08",
      titulo: "FOLLOW OPERACIONAL DIÁRIO & STATUS LPCO (MAPA / VIGIAGRO)",
      categoria: "Follow Operacional",
      camposUtilizados: "Ref Savoy; Exportador; Fronteira; LPCO; Status LPCO; Canal Inspeção; Parecer Operacional;",
      formula: "Consolidação dos 28 registros diários de fronteira da planilha operacional",
      indexador: "Data de desembaraço / Chegada na fronteira",
      slaMeta: "Sem SLA",
      filtro: "Por Status LPCO (Deferido, Inspeção Física, Em Análise, Exigência), Por Canal de Inspeção, Por Fronteira",
      comentario: "Espelho da planilha FOLLOW Savoy enviada pela operação da Pibernat ao cliente. Atualização 1x por dia.",
      origemBigQuery: "REF_Savoy, FABRICANTE, PORTO_FRONTEIRA, LPCO_NUMERO",
      exemploOperacional: "Acompanhamento cirúrgico de coletas de amostras, laudos de laboratório e pareceres diários."
    },
    {
      id: "M09",
      titulo: "ÍNDICE DE TRANSIÇÃO PARA A NOVA DUIMP (PORTAL ÚNICO)",
      categoria: "Conformidade",
      camposUtilizados: "Tipo de documento (DI_DUIMP); Processos; Data de desembaraço;",
      formula: "(Processos com DUIMP / Total Geral de Processos) * 100",
      indexador: "Data de desembaraço",
      slaMeta: "Sem SLA",
      filtro: "Por tipo de declaração (DUIMP vs DI tradicional), Por modal",
      comentario: "Mede o avanço da implantação do Novo Processo de Importação (NPI) Siscomex. Atualização 1x por dia.",
      origemBigQuery: "DI_DUIMP, NUMERO, IM0028_PROCESSO_DESEMBARACADO",
      exemploOperacional: "Monitoramento do desligamento gradual da DI tradicional em favor da DUIMP."
    }
  ];

  const filtrados = metricas.filter(m => {
    const q = searchTerm.toLowerCase();
    const matchSearch = 
      m.titulo.toLowerCase().includes(q) ||
      m.camposUtilizados.toLowerCase().includes(q) ||
      m.origemBigQuery.toLowerCase().includes(q) ||
      m.comentario.toLowerCase().includes(q) ||
      m.categoria.toLowerCase().includes(q);
    const matchCat = filtroCategoria === "ALL" || m.categoria === filtroCategoria;
    return matchSearch && matchCat;
  });

  return (
    <div className="space-y-6 animate-fadeIn font-sans pb-12">
      
      {/* ============================================================
       * HEADER DA PÁGINA
       * ============================================================ */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-slate-800">
        <div className="flex items-center gap-3">
          <button 
            onClick={onBack}
            className="p-2.5 rounded-xl bg-slate-900 border border-slate-700 text-slate-300 hover:text-white hover:border-blue-500 transition-all shadow-sm"
            title="Voltar ao Dashboard"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-[10px] font-mono font-bold uppercase tracking-widest text-blue-400 bg-blue-950 px-2.5 py-0.5 rounded border border-blue-800/60">
                Fichas Técnicas das Métricas
              </span>
              <span className="text-[10px] font-mono text-emerald-400 bg-emerald-950 px-2.5 py-0.5 rounded border border-emerald-800/60 font-bold flex items-center gap-1">
                <CheckCircle2 className="w-3 h-3 text-emerald-400" />
                Padrão Operacional Savoy Indústria de Cosméticos
              </span>
              <span className="text-[10px] font-mono text-amber-300 bg-amber-950/80 px-2.5 py-0.5 rounded border border-amber-800/60 font-bold flex items-center gap-1">
                <RefreshCw className="w-3 h-3 text-amber-400" />
                Atualização da Base: 1x por dia
              </span>
            </div>
            <h1 className="text-2xl font-black text-white mt-1">
              Dicionário de Métricas & Especificações Técnicas
            </h1>
            <p className="text-xs text-slate-400">
              Mapeamento formal dos campos, fórmulas, indexadores, ausência de SLAs e regras de cálculo dos KPIs acordados
            </p>
          </div>
        </div>
      </div>

      {/* ============================================================
       * BANNER DE DIRETRIZES TÉCNICAS (PADRÃO Savoy FOODS)
       * ============================================================ */}
      <div className="p-4 sm:p-5 rounded-2xl bg-gradient-to-r from-blue-950/50 via-slate-900 to-indigo-950/40 border border-blue-800/40 shadow-xl space-y-3">
        <div className="flex items-center gap-2 text-blue-400 font-bold text-sm">
          <Info className="w-4 h-4" />
          <span>Diretrizes Oficiais de Governança de Indicadores (Pibernat x Savoy Indústria de Cosméticos)</span>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
          <div className="p-3 rounded-xl bg-slate-950/70 border border-slate-800">
            <span className="text-[10px] font-mono uppercase text-slate-400 block font-bold mb-1">Indexador Padrão Oficial</span>
            <strong className="text-white block text-sm">Data de Desembaraço</strong>
            <p className="text-[11px] text-slate-300 mt-0.5">
              Marco legal e fiscal de competência no Siscomex (campo IM0028_PROCESSO_DESEMBARACADO).
            </p>
          </div>

          <div className="p-3 rounded-xl bg-slate-950/70 border border-slate-800">
            <span className="text-[10px] font-mono uppercase text-slate-400 block font-bold mb-1">Periodicidade de Carga</span>
            <strong className="text-emerald-400 block text-sm">Atualização: 1x por dia</strong>
            <p className="text-[11px] text-slate-300 mt-0.5">
              Sincronização diária de dados D-1 via pipeline do Google BigQuery às 06:00 BRT.
            </p>
          </div>

          <div className="p-3 rounded-xl bg-slate-950/70 border border-slate-800">
            <span className="text-[10px] font-mono uppercase text-slate-400 block font-bold mb-1">Regra de SLAs</span>
            <strong className="text-amber-300 block text-sm">Sem Metas de SLA</strong>
            <p className="text-[11px] text-slate-300 mt-0.5">
              Painel focado estritamente em KPIs, volumetria, acompanhamento e tempos de ciclo realistas.
            </p>
          </div>
        </div>
      </div>

      {/* ============================================================
       * BARRA DE BUSCA E FILTROS DE CATEGORIA
       * ============================================================ */}
      <div className="p-4 rounded-xl bg-slate-900/80 border border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
          <input 
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Buscar por nome, fórmula, campos ou indexador..."
            className="w-full pl-9 pr-3 py-2 rounded-lg bg-slate-950 border border-slate-700 text-xs text-slate-200 focus:outline-none focus:border-blue-500"
          />
        </div>

        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar">
          <span className="text-xs font-mono text-slate-400 shrink-0">Categoria:</span>
          {["ALL", "Volumetria", "Parametrização", "Lead Time", "Follow Operacional", "Conformidade"].map(cat => (
            <button
              key={cat}
              onClick={() => setFiltroCategoria(cat)}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all whitespace-nowrap ${
                filtroCategoria === cat 
                  ? "bg-blue-600 text-white shadow-md shadow-blue-600/30"
                  : "bg-slate-950 text-slate-400 hover:text-white border border-slate-800"
              }`}
            >
              {cat === "ALL" ? "Todas" : cat}
            </button>
          ))}
        </div>
      </div>

      {/* ============================================================
       * FICHAS TÉCNICAS NO FORMATO EXATO DA PLANILHA DO CLIENTE
       * ============================================================ */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {filtrados.map((m) => (
          <div 
            key={m.id}
            className="rounded-2xl border overflow-hidden shadow-xl transition-all hover:border-blue-500/50 flex flex-col justify-between"
            style={{background:'var(--bg-card)', borderColor:'var(--border-base)'}}
          >
            {/* Tabela Idêntica à Especificação Técnica do Cliente */}
            <div className="w-full">
              {/* Header Azul da Tabela */}
              <div className="bg-[#2a5584] text-white px-4 py-2.5 flex items-center justify-between border-b border-[#3b6ea3]">
                <div className="flex items-center gap-2 font-mono font-bold text-xs uppercase tracking-wide">
                  <span>{m.titulo}</span>
                </div>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-blue-900/80 text-blue-200 border border-blue-400/30 font-bold">
                  {m.categoria}
                </span>
              </div>

              {/* Linhas da Tabela de Especificação */}
              <table className="w-full text-left text-xs border-collapse">
                <tbody className="divide-y divide-slate-800/80 font-sans">
                  
                  {/* Linha 1: Campos Utilizados */}
                  <tr className="hover:bg-slate-900/50 transition-colors">
                    <td className="w-1/3 py-2.5 px-4 font-bold text-slate-300 bg-slate-950/40 border-r border-slate-800/80 text-[11px] uppercase tracking-wider">
                      Campos utilizados
                    </td>
                    <td className="py-2.5 px-4 font-mono text-slate-200 text-xs">
                      {m.camposUtilizados}
                    </td>
                  </tr>

                  {/* Linha 2: Fórmula */}
                  <tr className="hover:bg-slate-900/50 transition-colors">
                    <td className="py-2.5 px-4 font-bold text-slate-300 bg-slate-950/40 border-r border-slate-800/80 text-[11px] uppercase tracking-wider">
                      Fórmula
                    </td>
                    <td className="py-2.5 px-4 font-mono text-cyan-300 text-xs font-semibold">
                      {m.formula}
                    </td>
                  </tr>

                  {/* Linha 3: Indexador */}
                  <tr className="hover:bg-slate-900/50 transition-colors">
                    <td className="py-2.5 px-4 font-bold text-slate-300 bg-slate-950/40 border-r border-slate-800/80 text-[11px] uppercase tracking-wider">
                      Indexador
                    </td>
                    <td className="py-2.5 px-4 font-mono text-emerald-400 text-xs font-bold">
                      {m.indexador}
                    </td>
                  </tr>

                  {/* Linha 4: SLA / Meta */}
                  <tr className="hover:bg-slate-900/50 transition-colors">
                    <td className="py-2.5 px-4 font-bold text-slate-300 bg-slate-950/40 border-r border-slate-800/80 text-[11px] uppercase tracking-wider">
                      SLA / Meta
                    </td>
                    <td className="py-2.5 px-4 text-slate-400 text-xs italic">
                      {m.slaMeta}
                    </td>
                  </tr>

                  {/* Linha 5: Filtro */}
                  <tr className="hover:bg-slate-900/50 transition-colors">
                    <td className="py-2.5 px-4 font-bold text-slate-300 bg-slate-950/40 border-r border-slate-800/80 text-[11px] uppercase tracking-wider">
                      Filtro
                    </td>
                    <td className="py-2.5 px-4 text-slate-200 text-xs">
                      {m.filtro}
                    </td>
                  </tr>

                  {/* Linha 6: Comentário */}
                  <tr className="hover:bg-slate-900/50 transition-colors">
                    <td className="py-2.5 px-4 font-bold text-slate-300 bg-slate-950/40 border-r border-slate-800/80 text-[11px] uppercase tracking-wider">
                      Comentário
                    </td>
                    <td className="py-2.5 px-4 text-slate-300 text-xs leading-relaxed">
                      {m.comentario}
                    </td>
                  </tr>

                </tbody>
              </table>
            </div>

            {/* Rodapé do Card com Mapeamento BigQuery */}
            <div className="p-3 bg-slate-950/80 border-t border-slate-800/80 flex items-center justify-between text-[11px] font-mono">
              <span className="text-slate-500">Mapeamento BigQuery:</span>
              <span className="text-slate-300 font-bold truncate max-w-[280px]" title={m.origemBigQuery}>
                {m.origemBigQuery}
              </span>
            </div>
          </div>
        ))}
      </div>

    </div>
  );
}
