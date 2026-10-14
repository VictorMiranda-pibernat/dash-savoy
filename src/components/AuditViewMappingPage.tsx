import React, { useState } from "react";
import { 
  ArrowLeft, 
  Database, 
  Search, 
  Layers, 
  CheckCircle2, 
  AlertTriangle, 
  HelpCircle, 
  BarChart3, 
  Clock, 
  FileText, 
  ShieldCheck, 
  Download,
  Filter,
  Eye,
  Info
} from "lucide-react";
import type { Language } from "../i18n";

interface AuditFieldMapping {
  id: string;
  nomeCampoView: string;
  tipoDado: string;
  metricaInfluenciada: string;
  paineisAfetados: string[];
  relevancia: "Crítica" | "Alta" | "Média";
  descricaoRegra: string;
  impactoSeNulo: string;
  exemploDado: string;
}

const AUDIT_MAPPINGS: AuditFieldMapping[] = [
  {
    id: "AUD-01",
    nomeCampoView: "REALIZACAO_EX0050_RECEBIMENTO_NOTA_FISCAL (EX0050)",
    tipoDado: "DATE / TIMESTAMP",
    metricaInfluenciada: "Marco Inicial & Agrupamento Mensal",
    paineisAfetados: ["Gráfico: Embarques por Modal/Mês", "Funil: Lead Time Etapa 1", "Filtro: Mês Emissão", "Tabela de Embarques"],
    relevancia: "Crítica",
    descricaoRegra: "Evento EX0050 no FComex / Siscomex: Data oficial de recebimento e faturamento da Nota Fiscal na planta Lactalis (Marco Zero do Lead Time).",
    impactoSeNulo: "Utiliza fallback de DATA_PRODUCAO / PROCESSO_ABERTURA para não perder o processo no dashboard.",
    exemploDado: "2026-08-15"
  },
  {
    id: "AUD-02",
    nomeCampoView: "PREVISAO_CARREGAMENTO (EX0001)",
    tipoDado: "DATE / TIMESTAMP",
    metricaInfluenciada: "Lead Time Etapa 1 e 2 (Coleta / Carregamento)",
    paineisAfetados: ["Funil: Lead Time Etapas 1 e 2", "Ficha do Processo (Timeline)", "Tabela de Embarques"],
    relevancia: "Crítica",
    descricaoRegra: "Evento EX0001 no FComex: Data prevista e realizada de carregamento da carga na planta fabril.",
    impactoSeNulo: "Utiliza REALIZACAO_ST0001_ABERTURA_DE_PROCESSO como fallback operacional.",
    exemploDado: "2026-08-18"
  },
  {
    id: "AUD-03",
    nomeCampoView: "REALIZACAO_EX0010_PARAMETRIZACAO_PROCESSO (EX0010)",
    tipoDado: "DATE / TIMESTAMP",
    metricaInfluenciada: "Desembaraço Aduaneiro & Lead Time Etapa 2/3",
    paineisAfetados: ["Ficha do Processo: Desembaraço (EX0010)", "Funil: Lead Time Etapa 2 e 3", "Auditoria DU-E"],
    relevancia: "Crítica",
    descricaoRegra: "Evento EX0010 no FComex: Data de parametrização e desembaraço aduaneiro da DU-E no Siscomex (449 registros preenchidos).",
    impactoSeNulo: "Se nulo, processo consta como pendente de conferência fiscal/aduaneira.",
    exemploDado: "2026-08-20"
  },
  {
    id: "AUD-04",
    nomeCampoView: "PREVISAO_EMBARQUE / ETD",
    tipoDado: "DATE / TIMESTAMP",
    metricaInfluenciada: "Partida Internacional & Lead Time Etapas 3 e 4",
    paineisAfetados: ["Funil: Lead Time Etapa 3 e 4", "Aging de Documentos (BL/AWB/CRT)", "Tabela de Embarques"],
    relevancia: "Crítica",
    descricaoRegra: "PREVISAO_EMBARQUE e ETD são o mesmo campo: Data estimada/efetiva de partida do navio, voo ou caminhão internacional.",
    impactoSeNulo: "Processo permanece como 'Aguardando Embarque' na esteira operacional.",
    exemploDado: "2026-08-22"
  },
  {
    id: "AUD-05",
    nomeCampoView: "PREVISAO_CHEGADA / ETA",
    tipoDado: "DATE / TIMESTAMP",
    metricaInfluenciada: "OTD (On-Time Delivery %) & Lead Time Etapas 4 e 5",
    paineisAfetados: ["Card: OTD On-Time %", "Gráfico: Histórico OTD", "Funil: Lead Time Etapa 4 e 5", "Tabela de Embarques"],
    relevancia: "Crítica",
    descricaoRegra: "PREVISAO_CHEGADA e ETA são o mesmo campo: Data de chegada no destino internacional comparada com o SLA contratual do cliente.",
    impactoSeNulo: "Calculado com base no tempo de trânsito padrão do modal (Rodoviário 25d / Marítimo 45d / Aéreo 10d).",
    exemploDado: "2026-09-08"
  },
  {
    id: "AUD-06",
    nomeCampoView: "DEADLINE_DOCUMENTAL / DEADLINE_VGM",
    tipoDado: "DATE / TIMESTAMP",
    metricaInfluenciada: "Cumprimento de DDL / Cut-off Portuário (%)",
    paineisAfetados: ["Card: Cumprimento DDL", "Banner Executivo", "Ficha do Processo (DDL Status)", "Filtro DDL"],
    relevancia: "Alta",
    descricaoRegra: "Data/hora limite do armador/terminal portuário para entrega dos documentos e gate-in da carga (não existe 'deadline carga', usa-se DDL Documental/VGM).",
    impactoSeNulo: "Nos processos marítimos sem deadline expresso ou modais terrestres, é assumido 'Cumprido'.",
    exemploDado: "2026-08-19"
  },
  {
    id: "AUD-07",
    nomeCampoView: "MODAL / MODAL_TRANSPORTE",
    tipoDado: "STRING",
    metricaInfluenciada: "Mix de Modais & Segregação de SLAs",
    paineisAfetados: ["Gráfico: Embarques por Modal", "Banner Executivo", "Filtro: Modal", "Comparativo Lead Time por Modal"],
    relevancia: "Crítica",
    descricaoRegra: "Classificação precisa entre Marítimo (Porto Santos/Rio Grande), Rodoviário (Foz do Iguaçu/Fronteira Mercosul) e Aéreo.",
    impactoSeNulo: "Dedução automática via prefixo de processo (FZIE = Rodoviário, RGDE/STSE = Marítimo, VCP/GRU = Aéreo).",
    exemploDado: "Rodoviário"
  },
  {
    id: "AUD-08",
    nomeCampoView: "CANAL & DUE_SITUACAO",
    tipoDado: "STRING",
    metricaInfluenciada: "Parametrização RFB & Taxa de Ocorrências",
    paineisAfetados: ["Aba: Ocorrências & Avarias", "Card: Ocorrências %", "Ficha do Processo (Canal Siscomex)"],
    relevancia: "Alta",
    descricaoRegra: "Canal da Receita Federal (Verde: liberação automática; Laranja: conferência documental; Vermelho: conferência física) e situação DU-E.",
    impactoSeNulo: "Considera canal normal / regular.",
    exemploDado: "LARANJA"
  },
  {
    id: "AUD-09",
    nomeCampoView: "PLANTA_EXPORTADORA / CLIENTE_FAT_CNPJ",
    tipoDado: "STRING",
    metricaInfluenciada: "Ranking de Volume por Planta & Filtro",
    paineisAfetados: ["Gráfico: Volume por Planta (Ton)", "Filtro: Planta Lactalis", "Ficha do Processo"],
    relevancia: "Alta",
    descricaoRegra: "Mapeamento das plantas Lactalis (Teutônia-RS, Sete Lagoas-MG, Pará de Minas-MG, Ijuí-RS, Carambeí-PR, Santa Rosa-RS, Araras-SP, etc.).",
    impactoSeNulo: "Agrupado em 'Planta Não Identificada'.",
    exemploDado: "Teutônia (RS)"
  },
  {
    id: "AUD-10",
    nomeCampoView: "PESO_LIQUIDO / PESO_LIQUIDO_PLANILHA",
    tipoDado: "FLOAT64 / NUMERIC",
    metricaInfluenciada: "Volumetria Total em Toneladas",
    paineisAfetados: ["Card: Volume (Ton)", "Gráfico: Volume por Planta", "Ranking por País", "Tabela de Embarques"],
    relevancia: "Alta",
    descricaoRegra: "Soma de peso líquido convertida para Toneladas (/1000).",
    impactoSeNulo: "Considera peso zero no cálculo de tonelagem total.",
    exemploDado: "22176.0"
  },
  {
    id: "AUD-11",
    nomeCampoView: "VALOR_USD / VMLE / VMCV",
    tipoDado: "FLOAT64 / NUMERIC",
    metricaInfluenciada: "Volumetria Financeira Exportada",
    paineisAfetados: ["Card: Valor FOB (USD)", "Ficha do Processo", "Tabela de Embarques"],
    relevancia: "Média",
    descricaoRegra: "Valor FOB comercial da carga em dólares para análise financeira de exportação.",
    impactoSeNulo: "Considera $0 no montante financeiro total do período.",
    exemploDado: "125213.76"
  },
  {
    id: "AUD-12",
    nomeCampoView: "PRODUTO / RESUMO_MERCADORIA",
    tipoDado: "STRING",
    metricaInfluenciada: "Segmentação por Linha Láctea & Filtro",
    paineisAfetados: ["Filtro: Produto / SKU", "Tabela de Embarques", "Ficha do Processo"],
    relevancia: "Média",
    descricaoRegra: "Identifica a mercadoria láctea (Manteiga, Leite Condensado, Creme de Leite, Nutrilac, Queijos) e código SKU.",
    impactoSeNulo: "Exibido como 'Lácteo Diverso'.",
    exemploDado: "MANTEIGA"
  },
  {
    id: "AUD-13",
    nomeCampoView: "PAIS / CLIENTE / IMPORTADOR_NOME",
    tipoDado: "STRING",
    metricaInfluenciada: "Ranking por País & Filtros Geográficos",
    paineisAfetados: ["Gráfico: Top Destinos & OTD", "Filtro: País Destino", "Tabela de Embarques"],
    relevancia: "Alta",
    descricaoRegra: "Importador comprador e país final para cálculo de OTD regional e volumetria internacional.",
    impactoSeNulo: "Dedução automática via cliente/porto de destino.",
    exemploDado: "Uruguai - Parmalat Uruguay S.R.L."
  },
  {
    id: "AUD-14",
    nomeCampoView: "TOTAL_DESPESAS / DESPESAS_TOTAIS_BRL (Fretes, Taxas, Estadias)",
    tipoDado: "FLOAT64 / NUMERIC",
    metricaInfluenciada: "Quadro de Despesas Total & Detalhamento por Modal",
    paineisAfetados: ["Banner Executivo: Despesas Total", "Detalhamento de Fretes e Taxas", "Ficha do Processo", "Tabela de Embarques"],
    relevancia: "Alta",
    descricaoRegra: "Consolidação de todas as despesas do embarque (Frete Local/Rodoviário, Frete Internacional Marítimo/Aéreo, Taxas Portuárias/Locais, THC, Estadias/Demurrage/Detention). O sistema realiza JOIN com fcomex_exportacao.despesas e está 100% preparado para os novos campos diretos da view.",
    impactoSeNulo: "Se nulo, exibe R$ 0,00 ou calcula a partir dos lançamentos da tabela fcomex_exportacao.despesas.",
    exemploDado: "25986.69"
  },
  {
    id: "AUD-15",
    nomeCampoView: "DATA DE CORTE OFICIAL (Desde 01/05/2026)",
    tipoDado: "DATE / TIMESTAMP",
    metricaInfluenciada: "Filtro de Governança & Histórico de Controle Ativo",
    paineisAfetados: ["Todos os Painéis do Dashboard", "Banner Executivo", "Métricas de OTD e SLA", "Tabela de Embarques"],
    relevancia: "Crítica",
    descricaoRegra: "Filtro estrito de corte que restringe os processos aos iniciados a partir de 01/05/2026 (COALESCE de data_abertura, PROCESSO_ABERTURA, REALIZACAO_ST0001, EX0050, PREVISAO_CARREGAMENTO >= '2026-05-01'), eliminando dados históricos de 2025 e início de 2026 anteriores ao controle de SLA.",
    impactoSeNulo: "Processos sem data definida são mantidos se possuírem numeração de 2026 em diante.",
    exemploDado: "2026-05-01"
  },
  {
    id: "AUD-16",
    nomeCampoView: "AREA",
    tipoDado: "STRING",
    metricaInfluenciada: "Nenhuma (Campo Informativo)",
    paineisAfetados: ["Desconsiderado"],
    relevancia: "Média",
    descricaoRegra: "Campo legado da tabela FComex que não é utilizado nas regras de negócio e dashboards da Lactalis.",
    impactoSeNulo: "Sem impacto no dashboard.",
    exemploDado: "nan"
  }
];

interface AuditViewMappingPageProps {
  onBack: () => void;
  language?: Language;
}

export function AuditViewMappingPage({ onBack, language = "pt" }: AuditViewMappingPageProps) {
  const [searchTerm, setSearchTerm] = useState("");
  const [relevanciaFiltro, setRelevanciaFiltro] = useState<string>("ALL");
  const [painelFiltro, setPainelFiltro] = useState<string>("ALL");
  const isEs = language === "es";

  const listaPaineis = [
    "ALL",
    "Card: OTD On-Time %",
    "Card: Cumprimento DDL",
    "Card: Volume (Ton)",
    "Gráfico: Embarques por Modal",
    "Funil: Lead Time",
    "Aba: Aging de Documentos",
    "Aba: Ocorrências & Avarias",
    "Tabela de Embarques"
  ];

  const filtrados = AUDIT_MAPPINGS.filter(m => {
    const matchesSearch = 
      m.nomeCampoView.toLowerCase().includes(searchTerm.toLowerCase()) ||
      m.metricaInfluenciada.toLowerCase().includes(searchTerm.toLowerCase()) ||
      m.descricaoRegra.toLowerCase().includes(searchTerm.toLowerCase()) ||
      m.impactoSeNulo.toLowerCase().includes(searchTerm.toLowerCase()) ||
      m.paineisAfetados.some(p => p.toLowerCase().includes(searchTerm.toLowerCase()));

    const matchesRelevancia = relevanciaFiltro === "ALL" || m.relevancia === relevanciaFiltro;
    const matchesPainel = painelFiltro === "ALL" || m.paineisAfetados.some(p => p.toLowerCase().includes(painelFiltro.toLowerCase().replace("card: ", "").replace("gráfico: ", "").replace("aba: ", "")));

    return matchesSearch && matchesRelevancia && matchesPainel;
  });

  const handleExportAuditCsv = () => {
    const headers = isEs ? [
      "ID",
      "Nombre del Campo en la View",
      "Tipo de Dato",
      "Relevancia",
      "Métrica Influenciada",
      "Paneles / Gráficos Afectados",
      "Regla de Negocio",
      "Impacto si está NULO",
      "Ejemplo de Dato"
    ] : [
      "ID",
      "Nome do Campo na View",
      "Tipo de Dado",
      "Relevância",
      "Métrica Influenciada",
      "Painéis / Gráficos Afetados",
      "Regra de Negócio",
      "Impacto se Estiver Nulo",
      "Exemplo de Dado"
    ];

    const rows = filtrados.map(m => [
      `"${m.id}"`,
      `"${m.nomeCampoView}"`,
      `"${m.tipoDado}"`,
      `"${m.relevancia}"`,
      `"${m.metricaInfluenciada}"`,
      `"${m.paineisAfetados.join(' | ')}"`,
      `"${m.descricaoRegra}"`,
      `"${m.impactoSeNulo}"`,
      `"${m.exemploDado}"`
    ]);

    const csvContent = "data:text/csv;charset=utf-8,\uFEFF" + [headers.join(";"), ...rows.map(e => e.join(";"))].join("\n");
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `Matriz_Auditoria_View_BigQuery_Lactalis_${new Date().toISOString().substring(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-6 animate-fadeIn">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6" style={{borderBottom:'1px solid var(--border-base)'}}>
        <div className="flex items-center gap-3">
          <button
            onClick={onBack}
            className="p-2.5 rounded-xl border hover:scale-105 transition-all flex items-center gap-2 text-xs font-mono font-bold"
            style={{background:'var(--bg-card)', borderColor:'var(--border-base)', color:'var(--text-primary)'}}
          >
            <ArrowLeft className="w-4 h-4 text-blue-400" /> {isEs ? "Volver al Dashboard" : "Voltar ao Dashboard"}
          </button>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-[10px] font-mono font-bold uppercase tracking-widest text-emerald-400 bg-emerald-950/80 px-2.5 py-0.5 rounded border border-emerald-800/50 flex items-center gap-1">
                <Database className="w-3 h-3 text-emerald-400" /> {isEs ? "Matriz de Auditoría y Linaje de Datos" : "Matriz de Auditoria & Linhagem de Dados"}
              </span>
            </div>
            <h1 className="text-2xl font-black tracking-tight mt-1" style={{color:'var(--text-heading)'}}>
              {isEs 
                ? "Mapeo de Campos de la View BigQuery $\\rightarrow$ Métricas y Paneles" 
                : "Mapeamento de Campos da View BigQuery $\\rightarrow$ Métricas & Painéis"}
            </h1>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={handleExportAuditCsv}
            className="px-3.5 py-2 rounded-xl text-xs font-mono font-bold border flex items-center gap-2 transition-all shadow-sm bg-emerald-600 hover:bg-emerald-500 text-white border-emerald-400"
          >
            <Download className="w-4 h-4" /> {isEs ? "Exportar Matriz de Auditoría" : "Exportar Matriz de Auditoria"}
          </button>
        </div>
      </div>

      {/* Banner Informativo */}
      <div className="rounded-2xl p-4 border bg-blue-950/30 border-blue-800/40 text-xs font-mono flex items-start gap-3">
        <Info className="w-5 h-5 text-blue-400 shrink-0 mt-0.5" />
        <div className="space-y-1">
          <p className="font-bold text-white">
            {isEs 
              ? "Guía de Auditoría para Ingeniería de Datos y Conexión de la View BigQuery" 
              : "Guia de Auditoria para Engenharia de Dados & Conexão da View BigQuery"}
          </p>
          <p className="text-slate-300 font-sans text-xs">
            {isEs 
              ? "Esta matriz detalla exactamente cómo cada columna física de la View en BigQuery alimenta los indicadores de OTD, DDL, Lead Time, Aging e Incidencias, además del impacto inmediato si el campo está nulo o inconsistente."
              : "Esta matriz detalha exatamente como cada coluna física da View no BigQuery alimenta os indicadores de OTD, DDL, Lead Time, Aging e Ocorrências, além do impacto imediato nos gráficos caso o campo esteja nulo ou inconsistente."}
          </p>
        </div>
      </div>

      {/* Barra de Busca e Filtros */}
      <div className="flex flex-col md:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            placeholder="Buscar por nome do campo na view, métrica, painel ou impacto..."
            value={searchTerm}
            onChange={e => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 rounded-xl border text-xs font-mono focus:outline-none focus:border-blue-500"
            style={{background:'var(--bg-card)', borderColor:'var(--border-base)', color:'var(--text-primary)'}}
          />
        </div>

        {/* Filtro de Relevância */}
        <div className="flex items-center gap-2">
          {["ALL", "Crítica", "Alta", "Média"].map(rel => (
            <button
              key={rel}
              onClick={() => setRelevanciaFiltro(rel)}
              className={`px-3 py-2 rounded-xl text-xs font-mono font-bold border transition-all ${
                relevanciaFiltro === rel
                  ? "bg-blue-600 text-white border-blue-500 shadow-md"
                  : "bg-slate-900/60 text-slate-400 border-slate-800 hover:text-white"
              }`}
            >
              {rel === "ALL" ? "Todas Relevâncias" : rel}
            </button>
          ))}
        </div>
      </div>

      {/* Tabela da Matriz de Auditoria */}
      <div className="rounded-2xl border overflow-hidden shadow-xl" style={{background:'var(--bg-card)', borderColor:'var(--border-base)'}}>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs font-mono">
            <thead>
              <tr className="border-b text-slate-400 text-[10px] uppercase font-bold tracking-wider" style={{background:'var(--bg-card-alt)', borderColor:'var(--border-base)'}}>
                <th className="py-3 px-4">Campo na View BigQuery</th>
                <th className="py-3 px-4">Tipo</th>
                <th className="py-3 px-4">Relevância</th>
                <th className="py-3 px-4">Métrica Influenciada</th>
                <th className="py-3 px-4">Painéis & Gráficos Afetados</th>
                <th className="py-3 px-4">Regra de Cálculo / Associação</th>
                <th className="py-3 px-4">Impacto se Estiver NULO</th>
              </tr>
            </thead>
            <tbody className="divide-y" style={{borderColor:'var(--border-subtle)'}}>
              {filtrados.map(m => (
                <tr key={m.id} className="hover:bg-blue-950/20 transition-colors">
                  {/* Nome do Campo na View */}
                  <td className="py-3.5 px-4 font-bold text-cyan-300 whitespace-nowrap">
                    <div className="flex items-center gap-1.5">
                      <Database className="w-3.5 h-3.5 text-cyan-400" />
                      <span className="font-mono">{m.nomeCampoView}</span>
                    </div>
                    <span className="text-[10px] text-slate-400 block font-normal mt-0.5 font-sans">Ex: {m.exemploDado}</span>
                  </td>

                  {/* Tipo */}
                  <td className="py-3.5 px-4 text-slate-400 text-[11px] whitespace-nowrap">{m.tipoDado}</td>

                  {/* Relevância */}
                  <td className="py-3.5 px-4 whitespace-nowrap">
                    <span className={`px-2 py-0.5 rounded text-[10px] font-bold border ${
                      m.relevancia === 'Crítica' ? 'bg-rose-950 text-rose-300 border-rose-800' :
                      m.relevancia === 'Alta' ? 'bg-amber-950 text-amber-300 border-amber-800' :
                      'bg-blue-950 text-blue-300 border-blue-800'
                    }`}>
                      {m.relevancia}
                    </span>
                  </td>

                  {/* Métrica Influenciada */}
                  <td className="py-3.5 px-4 font-bold text-white max-w-xs">{m.metricaInfluenciada}</td>

                  {/* Painéis Afetados */}
                  <td className="py-3.5 px-4 max-w-xs">
                    <div className="flex flex-wrap gap-1">
                      {m.paineisAfetados.map((p, idx) => (
                        <span key={idx} className="px-1.5 py-0.5 rounded bg-slate-800 text-[10px] text-slate-300 border border-slate-700">
                          {p}
                        </span>
                      ))}
                    </div>
                  </td>

                  {/* Regra de Negócio */}
                  <td className="py-3.5 px-4 text-slate-300 max-w-sm font-sans text-xs leading-relaxed">
                    {m.descricaoRegra}
                  </td>

                  {/* Impacto se Nulo */}
                  <td className="py-3.5 px-4 text-amber-300 max-w-xs font-sans text-xs leading-relaxed">
                    <div className="flex items-start gap-1.5">
                      <AlertTriangle className="w-3.5 h-3.5 text-amber-400 shrink-0 mt-0.5" />
                      <span>{m.impactoSeNulo}</span>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
