import React, { useState } from "react";
import { ArrowLeft, BookOpen, CheckCircle2, Clock, AlertTriangle, FileText, Search, Database, Layers, BarChart3, ShieldCheck } from "lucide-react";
import type { Language } from "../i18n";

interface AdminMetricsDictionaryPageProps {
  onBack: () => void;
  language?: Language;
}

export function AdminMetricsDictionaryPage({ onBack, language = "pt" }: AdminMetricsDictionaryPageProps) {
  const [searchTerm, setSearchTerm] = useState("");
  const [filtroStatus, setFiltroStatus] = useState<string>("ALL");
  const isEs = language === "es";

  const mapeamentos = [
    {
      id: "M01",
      metrica: isEs ? "Embarques por modal y por mes" : "Embarques por modal e por mês",
      campoNecessario: "MÊS / EX0050",
      mapeamentoFcomex: "REALIZACAO_EX0050_RECEBIMENTO_NOTA_FISCAL",
      status: isEs ? "Disponible" : "Disponível",
      categoria: isEs ? "Volumetría" : "Volumetria",
      analise: isEs ? "Agrupa los embarques por el mes de emisión y facturación de la Factura (evento EX0050)." : "Agrupa os embarques pelo mês de emissão e faturamento da Nota Fiscal (evento EX0050).",
      regrasCalculo: isEs ? "Conteo de procesos distintos agrupados por Mes de Emisión y segregados por Modal." : "Contagem de processos distintos agrupados por Mês de Emissão e segregados por Modal."
    },
    {
      id: "M02",
      metrica: isEs ? "Embarques por modal y por mes" : "Embarques por modal e por mês",
      campoNecessario: "Modais do processo (Marítimo, Rodoviário, Aéreo)",
      mapeamentoFcomex: "MODAL / UNIDADE_OPERACIONAL / PREFIXO PROCESSO",
      status: isEs ? "Disponible" : "Disponível",
      categoria: isEs ? "Volumetría" : "Volumetria",
      analise: isEs ? "Necesario para la segregación por modal y medición de la distribución operativa." : "Necessário para a segregação por modal e medição da distribuição operacional.",
      regrasCalculo: isEs ? "Clasificación en Marítimo (Puerto Santos/Rio Grande), Terrestre (Frontera Mercosur) y Aéreo." : "Classificação em Marítimo (Porto Santos/Rio Grande), Rodoviário (Fronteira Mercosul) e Aéreo."
    },
    {
      id: "M03",
      metrica: "OTD (On-Time Delivery)",
      campoNecessario: "Data de Solicitação / Previsão",
      mapeamentoFcomex: "DATA_SOLICITACAO_CLIENTE / PREVISAO_CHEGADA (ETA)",
      status: isEs ? "Disponible" : "Disponível",
      categoria: isEs ? "SLA / Entrega" : "SLA / Entrega",
      analise: isEs ? "Compara la fecha pactada con la fecha de entrega / llegada a destino." : "Compara a data acordada com a data de entrega / chegada no destino.",
      regrasCalculo: isEs ? "Diferencia entre Fecha Real de Arribo y Fecha Solicitada por el Cliente (On-Time = Fecha Arribo <= Fecha Solicitada)." : "Diferença entre Data Real de Entrega no Destino e Data Solicitada pelo Cliente (On-Time = Data Entrega <= Data Solicitada)."
    },
    {
      id: "M04",
      metrica: "OTD (On-Time Delivery)",
      campoNecessario: "ETA (Chegada no Destino)",
      mapeamentoFcomex: "PREVISAO_CHEGADA / ETA (são o mesmo campo)",
      status: isEs ? "Disponible" : "Disponível",
      categoria: isEs ? "SLA / Entrega" : "SLA / Entrega",
      analise: isEs ? "Sirve para medir el on-time en destino y tiempo de tránsito internacional." : "Serve para medir o on-time no destino e tempo de trânsito internacional.",
      regrasCalculo: isEs ? "Porcentaje de procesos entregados a tiempo = (Entregas A Tiempo / Total Entregas) * 100." : "Percentual de processos entregues dentro do prazo acordado = (Entregas No Prazo / Total Entregas) * 100."
    },
    {
      id: "M05",
      metrica: isEs ? "Lead time promedio por etapa" : "Lead time médio por etapa",
      campoNecessario: "Data Emissão NF (Marco 1)",
      mapeamentoFcomex: "REALIZACAO_EX0050_RECEBIMENTO_NOTA_FISCAL (EX0050)",
      status: isEs ? "Disponible" : "Disponível",
      categoria: "Lead Time",
      analise: isEs ? "Hito inicial del proceso logístico (recepción y facturación en planta Lactalis)." : "Marco inicial do processo logístico (recebimento e faturamento na planta Lactalis).",
      regrasCalculo: isEs ? "Inicio del conteo del ciclo total del pedido." : "Início da contagem do ciclo total do pedido."
    },
    {
      id: "M06",
      metrica: isEs ? "Lead time promedio por etapa" : "Lead time médio por etapa",
      campoNecessario: "Data Carregamento (Marco 2)",
      mapeamentoFcomex: "PREVISAO_CARREGAMENTO (EX0001)",
      status: isEs ? "Disponible" : "Disponível",
      categoria: "Lead Time",
      analise: isEs ? "Hito de carga en fábrica (evento EX0001)." : "Marco de carregamento na fábrica (evento EX0001).",
      regrasCalculo: "Etapa 1 = Previsão/Carregamento (EX0001) - Emissão NF (EX0050)."
    },
    {
      id: "M07",
      metrica: isEs ? "Lead time promedio por etapa" : "Lead time médio por etapa",
      campoNecessario: "Desembaraço Aduaneiro (Marco 3)",
      mapeamentoFcomex: "REALIZACAO_EX0010_PARAMETRIZACAO_PROCESSO (EX0010)",
      status: isEs ? "Disponible" : "Disponível",
      categoria: "Lead Time",
      analise: isEs ? "Fecha de parametrización y despacho aduanero de DU-E en Siscomex (evento EX0010)." : "Data de parametrização e desembaraço aduaneiro da DU-E no Siscomex (evento EX0010).",
      regrasCalculo: "Etapa 2 = Desembaraço (EX0010) - Carregamento (EX0001)."
    },
    {
      id: "M08",
      metrica: isEs ? "Lead time promedio por etapa" : "Lead time médio por etapa",
      campoNecessario: "ETD - Partida / Embarque (Marco 4)",
      mapeamentoFcomex: "PREVISAO_EMBARQUE / ETD (são o mesmo campo)",
      status: isEs ? "Disponible" : "Disponível",
      categoria: "Lead Time",
      analise: isEs ? "Hito de salida física del país (zarpe del buque, vuelo o cruce de frontera)." : "Marco de saída física do país (zarpe do navio, voo ou passagem da fronteira).",
      regrasCalculo: "Etapa 3 = ETD Embarque - Desembaraço (EX0010)."
    },
    {
      id: "M09",
      metrica: isEs ? "Lead time promedio por etapa" : "Lead time médio por etapa",
      campoNecessario: "ETA - Chegada no Destino (Marco 5)",
      mapeamentoFcomex: "PREVISAO_CHEGADA / ETA (são o mesmo campo)",
      status: isEs ? "Disponible" : "Disponível",
      categoria: "Lead Time",
      analise: isEs ? "Hito de llegada al puerto/terminal de destino internacional." : "Marco de chegada no porto/terminal de destino internacional.",
      regrasCalculo: "Etapa 4 = ETA Chegada - ETD Embarque."
    },
    {
      id: "M10",
      metrica: isEs ? "Desempeño DDL Documental" : "Desempenho DDL Documental",
      campoNecessario: "DDL / DEADLINE / CUT-OFF",
      mapeamentoFcomex: "DATA_CUT_OFF_FARMACIA_OU_TERMINAL",
      status: isEs ? "Disponible" : "Disponível",
      categoria: "DDL / Documentação",
      analise: isEs ? "Mide el cumplimiento del plazo límite para entrega de carga/documentos en terminal portuaria." : "Mede o cumprimento do prazo limite para entrega da carga/documentos no terminal portuário.",
      regrasCalculo: isEs ? "Cumplido = Fecha Carga Real <= Fecha Cut-off." : "Cumprido = Data Carregamento Real <= Data Cut-off."
    },
    {
      id: "M11",
      metrica: isEs ? "Aging de Documentos de Transporte" : "Aging de Documentos de Transporte",
      campoNecessario: "Data de Emissão do BL / CRT / AWB",
      mapeamentoFcomex: "DATA_EMISSAO_BL / DATA_CRT",
      status: isEs ? "Disponible" : "Disponível",
      categoria: "DDL / Documentação",
      analise: isEs ? "Días transcurridos entre el embarque físico y la emisión del documento oficial." : "Dias decorridos entre o embarque físico e a emissão do documento oficial.",
      regrasCalculo: isEs ? "Días de Aging = Fecha Actual / Fecha Emisión - Fecha ETD." : "Dias de Aging = Data Atual / Data Emissão - Data ETD."
    },
    {
      id: "M12",
      metrica: isEs ? "Tasa de Incidencias y Averías" : "Taxa de Ocorrências e Avarias",
      campoNecessario: "Canal RFB / Histórico de Ocorrências",
      mapeamentoFcomex: "CANAL_RFB / OCORRENCIAS / MOTIVO_ATRASO",
      status: isEs ? "Disponible" : "Disponível",
      categoria: isEs ? "Incidencias" : "Ocorrências",
      analise: isEs ? "Mapea los canales de inspección aduanera (Verde, Naranja, Rojo) e incidencias operativas." : "Mapeia os canais de parametrização da Receita Federal (Verde, Laranja, Vermelho) e ocorrências.",
      regrasCalculo: isEs ? "Tasa = (Procesos con Incidencia / Total Procesos) * 100." : "Taxa = (Processos com Ocorrência / Total Processos) * 100."
    }
  ];

  const filtrados = mapeamentos.filter(m => {
    const matchesSearch = 
      m.metrica.toLowerCase().includes(searchTerm.toLowerCase()) ||
      m.campoNecessario.toLowerCase().includes(searchTerm.toLowerCase()) ||
      m.mapeamentoFcomex.toLowerCase().includes(searchTerm.toLowerCase()) ||
      m.categoria.toLowerCase().includes(searchTerm.toLowerCase());
    
    if (filtroStatus === "ALL") return matchesSearch;
    if (filtroStatus === "Disponível" || filtroStatus === "Disponible") return matchesSearch && (m.status === "Disponível" || m.status === "Disponible");
    return matchesSearch && m.status === filtroStatus;
  });

  return (
    <div className="space-y-6">
      {/* Header do Dicionário */}
      <div className="glass-panel rounded-2xl p-6 sm:p-8 shadow-xl border" style={{background:'var(--bg-card)', borderColor:'var(--border-base)'}}>
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-2">
            <button
              onClick={onBack}
              className="inline-flex items-center gap-2 text-xs font-mono text-blue-400 hover:text-blue-300 font-bold transition-colors"
            >
              <ArrowLeft className="w-4 h-4" /> {isEs ? "Volver al Panel Principal" : "Voltar ao Painel Geral"}
            </button>
            <div className="flex items-center gap-3">
              <div className="p-3 bg-blue-600/10 rounded-xl border border-blue-500/20 text-blue-400">
                <BookOpen className="w-6 h-6" />
              </div>
              <div>
                <h2 className="text-2xl font-black text-white font-mono">
                  {isEs ? "Diccionario de Métricas y Mapeo FCOMEX" : "Dicionário de Métricas & Mapeamento FCOMEX"}
                </h2>
                <p className="text-xs text-slate-400 font-mono">
                  {isEs ? "Documento de Especificación de Datos y Reglas de Negocio del Escopo Lactalis" : "Documento de Especificação de Dados & Regras de Negócio do Escopo Lactalis"}
                </p>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <span className="px-3 py-1.5 rounded-xl bg-emerald-950/80 border border-emerald-700/60 text-emerald-300 text-xs font-mono font-bold flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4" /> {isEs ? "12 Métricas Oficiales" : "12 Métricas Oficiais"}
            </span>
          </div>
        </div>
      </div>

      {/* Barra de Filtros e Busca */}
      <div className="p-4 rounded-2xl border flex flex-col md:flex-row md:items-center justify-between gap-4" style={{background:'var(--bg-card-alt)', borderColor:'var(--border-base)'}}>
        <div className="relative w-full md:w-96">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            placeholder={isEs ? "Buscar métrica, campo, tabla FComex..." : "Buscar métrica, campo, tabela FComex..."}
            value={searchTerm}
            onChange={e => setSearchTerm(e.target.value)}
            className="w-full pl-9 pr-4 py-2 rounded-xl text-xs font-mono border focus:outline-none focus:border-blue-500"
            style={{background:'var(--bg-card)', borderColor:'var(--border-base)', color:'var(--text-primary)'}}
          />
        </div>

        <div className="flex items-center gap-2">
          {["ALL", isEs ? "Disponible" : "Disponível"].map(st => (
            <button
              key={st}
              onClick={() => setFiltroStatus(st)}
              className={`px-3 py-2 rounded-xl text-xs font-mono font-bold border transition-all ${
                filtroStatus === st
                  ? "bg-blue-600 text-white border-blue-500 shadow-md"
                  : "bg-slate-900/60 text-slate-400 border-slate-800 hover:text-white"
              }`}
            >
              {st === "ALL" ? (isEs ? "Todos los Estados" : "Todos os Status") : st}
            </button>
          ))}
        </div>
      </div>

      {/* Tabela de Mapeamento */}
      <div className="rounded-2xl border overflow-hidden shadow-xl" style={{background:'var(--bg-card)', borderColor:'var(--border-base)'}}>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs font-mono">
            <thead>
              <tr className="border-b text-slate-400 text-[10px] uppercase font-bold tracking-wider" style={{background:'var(--bg-card-alt)', borderColor:'var(--border-base)'}}>
                <th className="py-3 px-4">ID</th>
                <th className="py-3 px-4">{isEs ? "Métrica / Objetivo (Alcance)" : "Métrica / Objetivo (Escopo)"}</th>
                <th className="py-3 px-4">{isEs ? "Campo Necesario" : "Campo Necessário"}</th>
                <th className="py-3 px-4">{isEs ? "Mapeo FCOMEX / Lactalis" : "Mapeamento FCOMEX / Lactalis"}</th>
                <th className="py-3 px-4">{isEs ? "Estado" : "Status"}</th>
                <th className="py-3 px-4">{isEs ? "Categoría" : "Categoria"}</th>
                <th className="py-3 px-4">{isEs ? "Análisis / Regla de Cálculo" : "Análise / Regra de Cálculo"}</th>
              </tr>
            </thead>
            <tbody className="divide-y" style={{borderColor:'var(--border-subtle)'}}>
              {filtrados.map(m => (
                <tr key={m.id} className="hover:bg-blue-950/20 transition-colors">
                  <td className="py-3 px-4 font-bold text-blue-400">{m.id}</td>
                  <td className="py-3 px-4 font-bold text-white max-w-xs">{m.metrica}</td>
                  <td className="py-3 px-4 text-cyan-300 font-semibold">{m.campoNecessario}</td>
                  <td className="py-3 px-4 text-slate-300 max-w-xs">{m.mapeamentoFcomex}</td>
                  <td className="py-3 px-4">
                    <span className={`px-2 py-0.5 rounded text-[10px] font-bold border ${
                      m.status === 'Disponível' || m.status === 'Disponible' ? 'bg-emerald-950 text-emerald-300 border-emerald-800' :
                      'bg-blue-950 text-blue-300 border-blue-800'
                    }`}>
                      {m.status}
                    </span>
                  </td>
                  <td className="py-3 px-4">
                    <span className="px-2 py-0.5 rounded text-[10px] bg-slate-800 text-slate-300 border border-slate-700">
                      {m.categoria}
                    </span>
                  </td>
                  <td className="py-3 px-4 text-slate-400 max-w-md font-sans leading-relaxed">
                    <p className="text-slate-200 text-xs mb-1 font-mono">{m.analise}</p>
                    <p className="text-[11px] text-slate-400"><strong className="text-blue-300">{isEs ? "Regla:" : "Regra:"}</strong> {m.regrasCalculo}</p>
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
