import React, { useState } from "react";
import { 
  BookOpen, 
  CheckCircle2, 
  Clock, 
  AlertTriangle, 
  FileText, 
  Search, 
  Ship, 
  Truck, 
  Plane, 
  Layers, 
  ShieldCheck, 
  HelpCircle,
  Calendar,
  Sparkles,
  ArrowRight
} from "lucide-react";
import type { Language } from "../i18n";

interface OperationalGuidePageProps {
  language?: Language;
}

export function OperationalGuidePage({ language = "pt" }: OperationalGuidePageProps) {
  const [searchTerm, setSearchTerm] = useState("");
  const isEs = language === "es";

  const slasModais = isEs ? [
    {
      modal: "Marítimo",
      icon: Ship,
      slaTotal: "45 días",
      tolerancia: "+2 días",
      badgeColor: "bg-cyan-950 text-cyan-300 border-cyan-800",
      etapas: [
        { nome: "1. Emisión Factura (EX0050) → Carga (EX0001)", meta: "2 a 3 días" },
        { nome: "2. Carga → Despacho Aduanero (EX0010) / DDL", meta: "3 días" },
        { nome: "3. Despacho → ETD (Zarpe del Buque)", meta: "3 días" },
        { nome: "4. ETD → ETA (Tránsito Internacional / Puerto Destino)", meta: "22 a 30 días" },
        { nome: "5. ETA → Liberación y Entrega Final", meta: "2 a 3 días" },
      ],
      observacao: "Considera la tolerancia estándar de atraque portuario y maniobras navieras."
    },
    {
      modal: "Terrestre / Carretero (Mercosur)",
      icon: Truck,
      slaTotal: "25 días",
      tolerancia: "+1 día",
      badgeColor: "bg-amber-950 text-amber-300 border-amber-800",
      etapas: [
        { nome: "1. Emisión Factura (EX0050) → Carga (EX0001)", meta: "1 a 2 días" },
        { nome: "2. Carga → Tránsito hasta Frontera (Foz/Uruguaiana)", meta: "3 a 5 días" },
        { nome: "3. Despacho Aduanero en Frontera (EX0010)", meta: "2 días" },
        { nome: "4. Tránsito Internacional a Destino (Argentina/Uruguay/Paraguay/Chile)", meta: "5 a 8 días" },
        { nome: "5. Despacho en Destino y Entrega", meta: "2 a 3 días" },
      ],
      observacao: "Flujo directo por camión con emisión de MIC/DTA y CRT."
    },
    {
      modal: "Aéreo",
      icon: Plane,
      slaTotal: "10 días",
      tolerancia: "0 días",
      badgeColor: "bg-indigo-950 text-indigo-300 border-indigo-800",
      etapas: [
        { nome: "1. Emisión Factura (EX0050) → Entrega en Aeropuerto (GRU/VCP)", meta: "1 día" },
        { nome: "2. Despacho Aduanero y Registro DU-E (EX0010)", meta: "1 día" },
        { nome: "3. Vuelo Internacional (ETD → ETA)", meta: "2 a 3 días" },
        { nome: "4. Despacho y Entrega en Destino", meta: "1 a 2 días" },
      ],
      observacao: "Envíos urgentes de muestras y productos de alto valor agregado."
    }
  ] : [
    {
      modal: "Marítimo",
      icon: Ship,
      slaTotal: "45 dias",
      tolerancia: "+2 dias",
      badgeColor: "bg-cyan-950 text-cyan-300 border-cyan-800",
      etapas: [
        { nome: "1. Emissão NF (EX0050) → Carregamento (EX0001)", meta: "2 a 3 dias" },
        { nome: "2. Carregamento → Desembaraço (EX0010) / DDL", meta: "3 dias" },
        { nome: "3. Desembaraço → ETD (Zarpe do Navio)", meta: "3 dias" },
        { nome: "4. ETD → ETA (Viagem Internacional / Porto Destino)", meta: "22 a 30 dias" },
        { nome: "5. ETA → Liberação e Entrega Final", meta: "2 a 3 dias" },
      ],
      observacao: "Considera a tolerância padrão de atracação portuária e movimentação de armadores."
    },
    {
      modal: "Rodoviário (Mercosul)",
      icon: Truck,
      slaTotal: "25 dias",
      tolerancia: "+1 dia",
      badgeColor: "bg-amber-950 text-amber-300 border-amber-800",
      etapas: [
        { nome: "1. Emissão NF (EX0050) → Carregamento (EX0001)", meta: "1 a 2 dias" },
        { nome: "2. Carregamento → Trânsito até Fronteira (Foz/Uruguaiana)", meta: "3 a 5 dias" },
        { nome: "3. Desembaraço Aduaneiro de Fronteira (EX0010)", meta: "2 dias" },
        { nome: "4. Trânsito Internacional até Destino (Argentina/Uruguai/Paraguai/Chile)", meta: "5 a 8 dias" },
        { nome: "5. Desembaraço no Destino e Entrega", meta: "2 a 3 dias" },
      ],
      observacao: "Fluxo direto por caminhão com emissão de MIC/DTA e CRT."
    },
    {
      modal: "Aéreo",
      icon: Plane,
      slaTotal: "10 dias",
      tolerancia: "0 dias",
      badgeColor: "bg-indigo-950 text-indigo-300 border-indigo-800",
      etapas: [
        { nome: "1. Emissão NF (EX0050) → Entrega no Aeroporto (GRU/VCP)", meta: "1 dia" },
        { nome: "2. Desembaraço Aduaneiro e Averbamento DU-E (EX0010)", meta: "1 dia" },
        { nome: "3. Voo Internacional (ETD → ETA)", meta: "2 a 3 dias" },
        { nome: "4. Desembaraço e Entrega no Destino", meta: "1 a 2 dias" },
      ],
      observacao: "Envios urgentes de amostras e produtos de alto valor agregado."
    }
  ];

  const statusList = isEs ? [
    {
      grupo: "OTD (On-Time Delivery)",
      status: "A Tiempo",
      cor: "bg-emerald-950 text-emerald-300 border-emerald-800",
      descricao: "Embarque entregado estrictamente en la fecha pactada o dentro del margen de tolerancia operativa (+2 días para marítimo y +1 día para terrestre).",
      gatilho: "Fecha de Llegada Real (ETA) <= Fecha Solicitada / Estimada + Tolerancia."
    },
    {
      grupo: "OTD (On-Time Delivery)",
      status: "Con Retraso",
      cor: "bg-rose-950 text-rose-300 border-rose-800",
      descricao: "Llegada física a destino ocurrida después del plazo límite acordado con el cliente o transportista.",
      gatilho: "Fecha de Llegada Real (ETA) > Fecha Solicitada / Estimada + Tolerancia."
    },
    {
      grupo: "OTD (On-Time Delivery)",
      status: "En Tránsito",
      cor: "bg-blue-950 text-blue-300 border-blue-800",
      descricao: "Carga actualmente en tránsito marítimo, terrestre o aéreo con fecha estimada futura de arribo. No penaliza el cálculo retroactivo de OTD.",
      gatilho: "Proceso en curso donde la fecha de arribo aún no ha ocurrido."
    },
    {
      grupo: "DDL Documental / Cut-off",
      status: "Cumplido",
      cor: "bg-emerald-950 text-emerald-300 border-emerald-800",
      descricao: "Carga en fábrica y gate-in en terminal portuaria completados antes del plazo estipulado por la naviera.",
      gatilho: "Fecha de Carga Real <= Deadline Documental / VGM / Cut-off."
    },
    {
      grupo: "DDL Documental / Cut-off",
      status: "Vencido",
      cor: "bg-rose-950 text-rose-300 border-rose-800",
      descricao: "La carga o entrega documental ocurrió después del cut-off del buque, generando riesgo de rolido de carga.",
      gatilho: "Fecha de Carga Real > Deadline Documental / Cut-off."
    },
    {
      grupo: "Control Documental (DU-E / BL / CRT)",
      status: "Enviado al Cliente",
      cor: "bg-emerald-950 text-emerald-300 border-emerald-800",
      descricao: "DU-E registrada y despachada en Siscomex, y documentación original (BL/CRT/AWB) emitida y enviada al importador.",
      gatilho: "DU-E Despachada o Proceso Facturado en FComex."
    },
    {
      grupo: "Control Documental (DU-E / BL / CRT)",
      status: "En Revisión",
      cor: "bg-amber-950 text-amber-300 border-amber-800",
      descricao: "DU-E o instrucción documental con pendiente de rectificación, LPCO o exigencia aduanera.",
      gatilho: "DU-E en situación de elaboración con pendiente."
    },
    {
      grupo: "Control Documental (DU-E / BL / CRT)",
      status: "Pendiente",
      cor: "bg-slate-900 text-slate-300 border-slate-700",
      descricao: "Número de DU-E o borrador de transporte aún no registrado en el sistema.",
      gatilho: "Campo DU-E ausente o no informado."
    },
    {
      grupo: "Canales de Aduana (RFB)",
      status: "Canal Verde",
      cor: "bg-emerald-950 text-emerald-300 border-emerald-800",
      descricao: "Despacho aduanero automático por Siscomex sin inspección documental ni física.",
      gatilho: "Parametrización RFB = Verde."
    },
    {
      grupo: "Canales de Aduana (RFB)",
      status: "Canal Naranja",
      cor: "bg-amber-950 text-amber-300 border-amber-800",
      descricao: "Inspección documental por la autoridad fiscal antes del despacho.",
      gatilho: "Parametrización RFB = Laranja."
    },
    {
      grupo: "Canales de Aduana (RFB)",
      status: "Canal Rojo",
      cor: "bg-rose-950 text-rose-300 border-rose-800",
      descricao: "Inspección física de la carga en terminal y examen minucioso de documentos fiscales.",
      gatilho: "Parametrización RFB = Vermelho."
    }
  ] : [
    {
      grupo: "OTD (On-Time Delivery)",
      status: "No Prazo",
      cor: "bg-emerald-950 text-emerald-300 border-emerald-800",
      descricao: "Embarque entregue rigorosamente na data acordada ou dentro da margem de tolerância operacional (+2 dias para marítimo e +1 dia para rodoviário).",
      gatilho: "Data de Chegada Real (ETA) <= Data de Solicitação / Previsão + Tolerância."
    },
    {
      grupo: "OTD (On-Time Delivery)",
      status: "Atrasado",
      cor: "bg-rose-950 text-rose-300 border-rose-800",
      descricao: "Chegada física no destino ocorreu após o prazo limite acordado com o cliente ou armador.",
      gatilho: "Data de Chegada Real (ETA) > Data de Solicitação / Previsão + Tolerância."
    },
    {
      grupo: "OTD (On-Time Delivery)",
      status: "Em Trânsito",
      cor: "bg-blue-950 text-blue-300 border-blue-800",
      descricao: "Carga atualmente em trânsito marítimo, rodoviário ou aéreo com previsão futura de chegada. Não penaliza o cálculo retroativo de OTD.",
      gatilho: "Processo em andamento onde a data de chegada ainda não ocorreu."
    },
    {
      grupo: "DDL Documental / Cut-off",
      status: "Cumprido",
      cor: "bg-emerald-950 text-emerald-300 border-emerald-800",
      descricao: "Carregamento na fábrica e gate-in no terminal portuário concluídos antes do prazo estipulado pelo armador.",
      gatilho: "Data de Carregamento Real <= Deadline Documental / VGM / Cut-off."
    },
    {
      grupo: "DDL Documental / Cut-off",
      status: "Expirado",
      cor: "bg-rose-950 text-rose-300 border-rose-800",
      descricao: "O carregamento ou entrega documental ocorreu após o cut-off do navio, gerando risco de rolagem de carga.",
      gatilho: "Data de Carregamento Real > Deadline Documental / Cut-off."
    },
    {
      grupo: "Controle Documental (DU-E / BL / CRT)",
      status: "Enviado ao Cliente",
      cor: "bg-emerald-950 text-emerald-300 border-emerald-800",
      descricao: "DU-E averbada e desembaraçada no Siscomex, e documentação original (BL/CRT/AWB) emitida e transmitida ao importador.",
      gatilho: "DU-E Averbada/Desembaraçada ou Processo Faturado no FComex."
    },
    {
      grupo: "Controle Documental (DU-E / BL / CRT)",
      status: "Em Revisão",
      cor: "bg-amber-950 text-amber-300 border-amber-800",
      descricao: "DU-E ou instrução documental com pendência de retificação, LPCO ou exigência aduaneira.",
      gatilho: "DU-E em situação de elaboração com pendência."
    },
    {
      grupo: "Controle Documental (DU-E / BL / CRT)",
      status: "Pendente",
      cor: "bg-slate-900 text-slate-300 border-slate-700",
      descricao: "Número de DU-E ou minuta de transporte ainda não registrada no sistema.",
      gatilho: "Campo DU-E ausente ou não informado."
    },
    {
      grupo: "Canais da Receita Federal (RFB)",
      status: "Canal Verde",
      cor: "bg-emerald-950 text-emerald-300 border-emerald-800",
      descricao: "Desembaraço aduaneiro automático pelo Siscomex sem conferência documental ou física.",
      gatilho: "Parametrização RFB = Verde."
    },
    {
      grupo: "Canais da Receita Federal (RFB)",
      status: "Canal Laranja",
      cor: "bg-amber-950 text-amber-300 border-amber-800",
      descricao: "Conferência documental pela autoridade fiscal da Receita Federal antes do desembaraço.",
      gatilho: "Parametrização RFB = Laranja."
    },
    {
      grupo: "Canais da Receita Federal (RFB)",
      status: "Canal Vermelho",
      cor: "bg-rose-950 text-rose-300 border-rose-800",
      descricao: "Conferência física da carga no terminal alfandegado e exame minucioso de documentos fiscais.",
      gatilho: "Parametrização RFB = Vermelho."
    }
  ];

  const marcosFcomex = isEs ? [
    {
      evento: "EX0050",
      nome: "Emisión y Recepción de Factura",
      origem: "REALIZACAO_EX0050_RECEBIMENTO_NOTA_FISCAL",
      descricao: "Hito inicial del proceso de exportación en Lactalis. Registra la emisión de la factura de salida y facturación en planta.",
      impacto: "Inicia el cómputo del ciclo de Lead Time Total."
    },
    {
      evento: "EX0001",
      nome: "Carga de Mercancía / Recolección",
      origem: "PREVISAO_CARREGAMENTO / REALIZACAO_EX0001",
      descricao: "Fecha en la que el contenedor o camión es cargado en la planta de Lactalis e inicia el viaje hacia el puerto o frontera.",
      impacto: "Base para verificación de cumplimiento de DDL Cut-off."
    },
    {
      evento: "EX0010",
      nome: "Parametrización y Despacho Aduanero",
      origem: "REALIZACAO_EX0010_PARAMETRIZACAO_PROCESSO",
      descricao: "Fecha de inspección aduanera y liberación fiscal de la DU-E en Siscomex por la autoridad aduanera.",
      impacto: "Concluye la etapa aduanera y libera el embarque para salida física."
    },
    {
      evento: "ETD",
      nome: "Salida / Confirmación de Embarque (ETD)",
      origem: "PREVISAO_EMBARQUE / ETD",
      descricao: "Fecha de zarpe del buque, partida del vuelo o cruce de frontera por camión.",
      impacto: "Inicia el tránsito internacional."
    },
    {
      evento: "ETA",
      nome: "Llegada Prevista / Confirmada (ETA)",
      origem: "PREVISAO_CHEGADA / ETA",
      descricao: "Fecha de atraque del buque en puerto de destino, aterrizaje o arribo del camión en el país importador.",
      impacto: "Principal indicador para medición de OTD (On-Time Delivery)."
    }
  ] : [
    {
      evento: "EX0050",
      nome: "Emissão e Recebimento da Nota Fiscal",
      origem: "REALIZACAO_EX0050_RECEBIMENTO_NOTA_FISCAL",
      descricao: "Marco inicial do processo de exportação na Lactalis. Registra a emissão da NF de saída e faturamento do produto na fábrica.",
      impacto: "Inicia a contagem do ciclo de Lead Time Total."
    },
    {
      evento: "EX0001",
      nome: "Previsão / Realização de Carregamento",
      origem: "PREVISAO_CARREGAMENTO / REALIZACAO_EX0001",
      descricao: "Data em que o veículo/contêiner é carregado na unidade produtora da Lactalis e inicia a viagem até o porto ou fronteira.",
      impacto: "Base para verificação de cumprimento de DDL Cut-off."
    },
    {
      evento: "EX0010",
      nome: "Parametrização e Desembaraço Aduaneiro",
      origem: "REALIZACAO_EX0010_PARAMETRIZACAO_PROCESSO",
      descricao: "Data da conferência aduaneira e liberação fiscal da DU-E no Siscomex pela Receita Federal e MAPA.",
      impacto: "Conclui a etapa aduaneira e libera o contêiner para embarque físico."
    },
    {
      evento: "ETD",
      nome: "Previsão / Confirmação de Embarque (ETD)",
      origem: "PREVISAO_EMBARQUE / ETD",
      descricao: "Data de zarpe do navio, partida do voo ou travessia da fronteira pelo caminhão.",
      impacto: "Inicia o trânsito internacional."
    },
    {
      evento: "ETA",
      nome: "Previsão / Confirmação de Chegada (ETA)",
      origem: "PREVISAO_CHEGADA / ETA",
      descricao: "Data de atracação do navio no porto de destino, aterrissagem do voo ou chegada do caminhão no país importador.",
      impacto: "Principal indicador para apuração de OTD (On-Time Delivery)."
    }
  ];

  const filteredStatus = statusList.filter(s => {
    if (searchTerm && !s.status.toLowerCase().includes(searchTerm.toLowerCase()) && !s.descricao.toLowerCase().includes(searchTerm.toLowerCase()) && !s.grupo.toLowerCase().includes(searchTerm.toLowerCase())) {
      return false;
    }
    return true;
  });

  return (
    <div className="space-y-8 animate-fadeIn">
      {/* HEADER DO GUIA OPERACIONAL */}
      <div className="glass-panel rounded-2xl p-6 sm:p-8 shadow-xl border" style={{background:'var(--bg-card)', borderColor:'var(--border-base)'}}>
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <div className="flex items-center gap-2">
              <span className="px-3 py-1 rounded-full text-xs font-mono font-bold bg-blue-950 text-blue-300 border border-blue-800 flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-blue-400" /> {isEs ? "Manual Oficial de Operaciones" : "Manual Oficial de Operações"}
              </span>
              <span className="text-xs text-slate-400 font-mono">Versão 2.4 • Lactalis Comex</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
              {isEs ? "Guía Operativa y Diccionario de Estados" : "Guia Operacional & Dicionário de Status"}
            </h2>
            <p className="text-xs sm:text-sm text-slate-300 max-w-3xl">
              {isEs 
                ? "Consulte los estándares de SLA por modal, reglas de cálculo de puntualidad (OTD), definición de cada estado operativo y mapeo de eventos oficiales de FComex / BigQuery."
                : "Consulte os padrões de SLA por modal, regras de cálculo de pontualidade (OTD), definição detalhada de cada status operacional e mapeamento dos eventos oficiais do FComex / BigQuery."}
            </p>
          </div>

          {/* BARRA DE PESQUISA RÁPIDA */}
          <div className="relative min-w-[280px]">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder={isEs ? "Buscar estado, sigla, evento..." : "Buscar status, sigla, evento..."}
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 rounded-xl text-xs font-mono bg-slate-900 border border-slate-700 text-white placeholder-slate-500 focus:outline-none focus:border-blue-500 transition-all shadow-inner"
            />
          </div>
        </div>
      </div>

      {/* SEÇÃO 1: METAS DE SLA & FLUXO POR MODAL */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-lg font-black font-mono uppercase text-white tracking-wider flex items-center gap-2">
              <Clock className="w-5 h-5 text-blue-400" /> {isEs ? "1. Metas de SLA y Pautas Operativas por Modal" : "1. Metas de SLA & Padrões Operacionais por Modal"}
            </h3>
            <p className="text-xs text-slate-400">
              {isEs ? "Tiempos promedio de referencia desde la facturación en planta hasta el destino final" : "Tempos médios de referência desde o faturamento na fábrica até o destino"}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {slasModais.map((m) => {
            const Icon = m.icon;
            return (
              <div 
                key={m.modal}
                className="rounded-2xl p-6 border shadow-xl flex flex-col justify-between space-y-4 transition-all hover:scale-[1.01]"
                style={{background:'var(--bg-card-alt)', borderColor:'var(--border-base)'}}
              >
                <div>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2.5">
                      <div className="p-2.5 rounded-xl bg-slate-900 border border-slate-800 text-blue-400">
                        <Icon className="w-5 h-5" />
                      </div>
                      <h4 className="text-base font-bold text-white font-mono">{m.modal}</h4>
                    </div>
                    <span className={`px-2.5 py-1 rounded-lg text-xs font-bold font-mono border ${m.badgeColor}`}>
                      SLA: {m.slaTotal}
                    </span>
                  </div>

                  <div className="mt-4 pt-4 border-t border-slate-800/80 space-y-2.5">
                    <span className="text-[11px] font-mono font-bold uppercase text-slate-400 block">
                      {isEs ? "Etapas de Lead Time:" : "Etapas de Lead Time:"}
                    </span>
                    {m.etapas.map((et, i) => (
                      <div key={i} className="flex items-center justify-between text-xs font-mono py-1 border-b border-slate-800/40">
                        <span className="text-slate-300 text-[11px]">{et.nome}</span>
                        <span className="text-white font-bold whitespace-nowrap">{et.meta}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="pt-3 border-t border-slate-800/80">
                  <div className="flex items-center justify-between text-[11px] font-mono text-slate-400">
                    <span>{isEs ? "Tolerancia de Tránsito:" : "Tolerância de Trânsito:"}</span>
                    <strong className="text-emerald-400">{m.tolerancia}</strong>
                  </div>
                  <p className="text-[10px] text-slate-400 mt-1 italic leading-relaxed">{m.observacao}</p>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* SEÇÃO 2: DICIONÁRIO DETALHADO DE STATUS */}
      <div className="space-y-4">
        <div>
          <h3 className="text-lg font-black font-mono uppercase text-white tracking-wider flex items-center gap-2">
            <Layers className="w-5 h-5 text-purple-400" /> {isEs ? "2. Diccionario de Estados del Panel" : "2. Dicionário de Status do Painel"}
          </h3>
          <p className="text-xs text-slate-400">
            {isEs ? "Significado de cada estado mostrado en los KPIs y en las tablas operativas" : "Significado de cada status exibido nos KPIs e nas tabelas operacionais"}
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredStatus.map((st, index) => (
            <div 
              key={index}
              className="rounded-2xl p-5 border shadow-lg space-y-3 flex flex-col justify-between"
              style={{background:'var(--bg-card-alt)', borderColor:'var(--border-base)'}}
            >
              <div>
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-mono uppercase font-bold text-slate-400">{st.grupo}</span>
                  <span className={`px-2.5 py-0.5 rounded-full text-xs font-bold font-mono border ${st.cor}`}>
                    {st.status}
                  </span>
                </div>
                <p className="text-xs text-slate-200 mt-2.5 leading-relaxed">
                  {st.descricao}
                </p>
              </div>

              <div className="pt-3 border-t border-slate-800/80">
                <span className="text-[10px] font-mono font-bold uppercase text-slate-400 block">
                  {isEs ? "Regla del Sistema:" : "Regra do Sistema:"}
                </span>
                <span className="text-[11px] font-mono text-cyan-300 block mt-0.5">{st.gatilho}</span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* SEÇÃO 3: MAPEAMENTO DOS MARCOS OFICIAIS FCOMEX / BIGQUERY */}
      <div className="space-y-4">
        <div>
          <h3 className="text-lg font-black font-mono uppercase text-white tracking-wider flex items-center gap-2">
            <FileText className="w-5 h-5 text-emerald-400" /> {isEs ? "3. Mapeo de Eventos e Hitos Operativos (FComex)" : "3. Mapeamento de Eventos e Marcos Operacionais (FComex)"}
          </h3>
          <p className="text-xs text-slate-400">
            {isEs ? "Origen de cada fecha en la base de datos y su impacto en el cálculo de los KPIs" : "Origem de cada data no banco de dados e seu impacto no cálculo dos KPIs"}
          </p>
        </div>

        <div className="rounded-2xl border overflow-hidden shadow-xl" style={{background:'var(--bg-card)', borderColor:'var(--border-base)'}}>
          <div className="w-full overflow-x-auto">
            <table className="w-full text-left text-xs font-mono">
              <thead>
                <tr className="border-b text-slate-400 text-[10px] uppercase font-bold tracking-wider" style={{background:'var(--bg-card-alt)', borderColor:'var(--border-base)'}}>
                  <th className="py-3 px-4 w-[12%]">{isEs ? "Evento" : "Evento"}</th>
                  <th className="py-3 px-4 w-[24%]">{isEs ? "Nombre del Hito" : "Nome do Marco"}</th>
                  <th className="py-3 px-4 w-[28%]">{isEs ? "Columna en BigQuery" : "Coluna no BigQuery"}</th>
                  <th className="py-3 px-4 w-[36%]">{isEs ? "Finalidad e Impacto en el Dashboard" : "Finalidade & Impacto no Dashboard"}</th>
                </tr>
              </thead>
              <tbody className="divide-y" style={{borderColor:'var(--border-subtle)'}}>
                {marcosFcomex.map((m) => (
                  <tr key={m.evento} className="hover:bg-slate-800/30 transition-colors">
                    <td className="py-3 px-4">
                      <span className="px-2 py-0.5 rounded text-xs font-black bg-blue-950 text-blue-300 border border-blue-800">
                        {m.evento}
                      </span>
                    </td>
                    <td className="py-3 px-4">
                      <strong className="text-white block">{m.nome}</strong>
                      <span className="text-[11px] text-slate-400">{m.descricao}</span>
                    </td>
                    <td className="py-3 px-4">
                      <code className="text-[11px] text-purple-300 bg-purple-950/60 px-2 py-1 rounded border border-purple-800/60 block truncate">
                        {m.origem}
                      </code>
                    </td>
                    <td className="py-3 px-4 text-slate-300 text-[11px]">
                      {m.impacto}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

    </div>
  );
}
