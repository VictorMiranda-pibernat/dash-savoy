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
    nomeCampoView: "NUMERO",
    tipoDado: "STRING",
    metricaInfluenciada: "Chave Primária & Rastreabilidade do Processo",
    paineisAfetados: ["Tabela Geral de Processos", "Ficha do Processo", "Filtro de Busca Global", "Auditoria de Integridade"],
    relevancia: "Crítica",
    descricaoRegra: "Código único identificador do processo no FComex Pibernat (ex: SBJI2551852, URGI2657037). O prefixo de 3 a 4 letras define a filial operacional da Pibernat.",
    impactoSeNulo: "Registro descartado ou marcado como ID inconsistente.",
    exemploDado: "SBJI2551852"
  },
  {
    id: "AUD-02",
    nomeCampoView: "REF_Savoy",
    tipoDado: "STRING",
    metricaInfluenciada: "Referência Comercial & PO do Cliente Savoy Indústria de Cosméticos",
    paineisAfetados: ["Tabela Geral de Processos", "Ficha do Processo", "Filtro de Busca Global"],
    relevancia: "Crítica",
    descricaoRegra: "Número do Pedido de Compra (PO) ou referência interna do cliente Savoy Indústria de Cosméticos (ex: Savoy873042 - RUNFO). Permite ao cliente cruzar com seu ERP.",
    impactoSeNulo: "Exibe o próprio número do processo Pibernat como fallback.",
    exemploDado: "Savoy873042 - RUNFO"
  },
  {
    id: "AUD-03",
    nomeCampoView: "VIA_DE_TRANSPORTE",
    tipoDado: "STRING",
    metricaInfluenciada: "Volumetria por Modal / Via de Transporte",
    paineisAfetados: ["Gráfico: Volumetria Mensal por Via", "Cards de KPIs", "Filtro de Via", "Ficha do Processo"],
    relevancia: "Crítica",
    descricaoRegra: "Via de transporte utilizada: RODOVIARIA, MARITIMA, AEREA ou ENTRADA/SAIDA FICTA. Normalizada no front-end para Rodoviário, Marítimo e Aéreo.",
    impactoSeNulo: "Assume Rodoviário como via predominante de fronteira.",
    exemploDado: "RODOVIARIA"
  },
  {
    id: "AUD-04",
    nomeCampoView: "PORTO_FRONTEIRA",
    tipoDado: "STRING",
    metricaInfluenciada: "Distribuição Geográfica de Entrada Aduaneira",
    paineisAfetados: ["Gráfico: Top Portos e Fronteiras", "Filtro de Porto/Fronteira", "Tabela Geral", "Ficha do Processo"],
    relevancia: "Crítica",
    descricaoRegra: "Ponto alfandegado de entrada no Brasil (ex: IRF - SÃO BORJA, ALF - URUGUAIANA, ALF - FOZ DO IGUAÇU, CHUÍ, SANTOS, MANAUS).",
    impactoSeNulo: "Classificado como 'Porto/Fronteira Não Informado'.",
    exemploDado: "IRF - SÃO BORJA"
  },
  {
    id: "AUD-05",
    nomeCampoView: "PRODUTO",
    tipoDado: "STRING",
    metricaInfluenciada: "Mix de Mercadorias & Categorização de Carga",
    paineisAfetados: ["Gráfico: Top Produtos", "Filtro de Produto", "Tabela Geral", "Ficha do Processo"],
    relevancia: "Alta",
    descricaoRegra: "Descrição da mercadoria importada pela Savoy Indústria de Cosméticos (ex: LEITE EM PO INTEGRAL, SEBO BOVINO, TAURINA, PICANHA, MIX BOVINO, WHEY PROTEIN).",
    impactoSeNulo: "Classificado como 'MERCADORIA DIVERSA'.",
    exemploDado: "LEITE EM PO INTEGRAL"
  },
  {
    id: "AUD-06",
    nomeCampoView: "CANAL",
    tipoDado: "STRING",
    metricaInfluenciada: "Taxa de Canal Verde & Desembaraço Aduaneiro",
    paineisAfetados: ["Card: Taxa Canal Verde", "Gráfico: Distribuição de Canais RFB", "Filtro de Canal", "Ficha do Processo"],
    relevancia: "Crítica",
    descricaoRegra: "Parametrização da Receita Federal do Brasil: VERDE (desembaraço automático), AMARELO (exame documental), VERMELHO (exame documental e físico) ou CINZA.",
    impactoSeNulo: "Verifica campo DI_SITUACAO como fallback; se nulo, marca como 'Não Parametrizado'.",
    exemploDado: "VERDE"
  },
  {
    id: "AUD-07",
    nomeCampoView: "DI_NUMERO",
    tipoDado: "STRING",
    metricaInfluenciada: "Documento de Despacho Aduaneiro",
    paineisAfetados: ["Tabela de Processos", "Ficha do Processo", "Filtro de Busca"],
    relevancia: "Alta",
    descricaoRegra: "Número oficial da Declaração de Importação registrada no Siscomex no padrão AA/NNNNNNN-D (ex: 25/0988986-8).",
    impactoSeNulo: "Exibe como pendente de registro da DI.",
    exemploDado: "25/0988986-8"
  },
  {
    id: "AUD-08",
    nomeCampoView: "DI_DUIMP",
    tipoDado: "STRING",
    metricaInfluenciada: "Índice de Adoção da Nova DUIMP",
    paineisAfetados: ["Card: Adoção DUIMP", "Filtro de Tipo de Documento", "Tabela de Processos"],
    relevancia: "Alta",
    descricaoRegra: "Diferencia o modelo legado de DI (Declaração de Importação) da nova DUIMP (Declaração Única de Importação do Portal Único Siscomex).",
    impactoSeNulo: "Assume modelo tradicional 'DI'.",
    exemploDado: "DI"
  },
  {
    id: "AUD-09",
    nomeCampoView: "CONHECIMENTO",
    tipoDado: "STRING",
    metricaInfluenciada: "Documentação de Transporte Internacional",
    paineisAfetados: ["Tabela de Processos", "Ficha do Processo", "Filtro de Busca"],
    relevancia: "Alta",
    descricaoRegra: "Número do documento de transporte: CRT (Rodoviário), BL (Marítimo) ou AWB (Aéreo).",
    impactoSeNulo: "Identifica documento pendente de inserção.",
    exemploDado: "001AR428400520"
  },
  {
    id: "AUD-10",
    nomeCampoView: "FABRICANTE",
    tipoDado: "STRING",
    metricaInfluenciada: "Rastreabilidade de Fornecedores Internacionais",
    paineisAfetados: ["Gráfico: Top Fabricantes", "Filtro de Fabricante", "Ficha do Processo"],
    relevancia: "Média",
    descricaoRegra: "Razão social da planta ou produtor fabricante no exterior (ex: FRIGORÍFICO LAS PIEDRAS, CONAPROLE, LA HOLANDA).",
    impactoSeNulo: "Exibe 'Fabricante Não Informado'.",
    exemploDado: "FRIGORÍFICO LAS PIEDRAS S.A."
  },
  {
    id: "AUD-11",
    nomeCampoView: "LI_NUMERO",
    tipoDado: "STRING",
    metricaInfluenciada: "Controle de Licenciamento de Importação",
    paineisAfetados: ["Indicadores de Anuência", "Ficha do Processo"],
    relevancia: "Média",
    descricaoRegra: "Número da Licença de Importação (LI) prévia exigida por órgãos como MAPA, ANVISA ou DECEX.",
    impactoSeNulo: "Dispensada ou sem exigência de LI prévia.",
    exemploDado: "25/1679723-2"
  },
  {
    id: "AUD-12",
    nomeCampoView: "LPCO_NUMERO",
    tipoDado: "STRING",
    metricaInfluenciada: "Módulo LPCO no Portal Único",
    paineisAfetados: ["Indicadores de Anuência", "Ficha do Processo"],
    relevancia: "Média",
    descricaoRegra: "Identificador de Licenças, Permissões, Certificados e Outros no Portal Único Siscomex.",
    impactoSeNulo: "Operação sem exigência de LPCO.",
    exemploDado: "LPCO-26-0042"
  },
  {
    id: "AUD-13",
    nomeCampoView: "IM0013_DATA_EMBARQUE",
    tipoDado: "TIMESTAMP",
    metricaInfluenciada: "Marco 1: Partida / Embarque Internacional",
    paineisAfetados: ["Lead Time Trânsito", "Timeline da Ficha", "Volumetria Mensal"],
    relevancia: "Crítica",
    descricaoRegra: "Evento IM0013 no FComex: Data e hora de embarque da carga no exterior (ETD efetivo).",
    impactoSeNulo: "Utiliza data de chegada como ponto de partida da trilha.",
    exemploDado: "2026-05-03 08:11:00"
  },
  {
    id: "AUD-14",
    nomeCampoView: "IM0015_DATA_CHEGADA",
    tipoDado: "TIMESTAMP",
    metricaInfluenciada: "Marco 2: Chegada no Porto / Fronteira",
    paineisAfetados: ["Lead Time Trânsito", "Lead Time Registro", "Timeline da Ficha"],
    relevancia: "Crítica",
    descricaoRegra: "Evento IM0015 no FComex: Data e hora em que a carga atracou no porto ou ingressou na fronteira aduaneira.",
    impactoSeNulo: "Processo considerado em trânsito internacional.",
    exemploDado: "2026-05-03 08:11:00"
  },
  {
    id: "AUD-15",
    nomeCampoView: "IM0023_REGISTRO_DA_DI",
    tipoDado: "TIMESTAMP",
    metricaInfluenciada: "Marco 3: Registro da DI / DUIMP no Siscomex",
    paineisAfetados: ["Lead Time Desembaraço", "Timeline da Ficha", "Status do Processo"],
    relevancia: "Crítica",
    descricaoRegra: "Evento IM0023 no FComex: Momento em que a DI foi numerada e transmitida à Receita Federal para parametrização.",
    impactoSeNulo: "Processo aguardando registro aduaneiro.",
    exemploDado: "2026-05-06 13:52:48"
  },
  {
    id: "AUD-16",
    nomeCampoView: "IM0028_PROCESSO_DESEMBARACADO",
    tipoDado: "TIMESTAMP",
    metricaInfluenciada: "Marco 4: Desembaraço Aduaneiro Concedido",
    paineisAfetados: ["Lead Time Desembaraço", "Status Liberado", "Timeline da Ficha"],
    relevancia: "Crítica",
    descricaoRegra: "Evento IM0028 no FComex: Conclusão do despacho aduaneiro pela Receita Federal (concessão de desembaraço).",
    impactoSeNulo: "Processo em análise na conferência aduaneira.",
    exemploDado: "2026-05-08 14:24:44"
  },
  {
    id: "AUD-17",
    nomeCampoView: "IM0034_LIBERACAO_DA_MERCADORIA",
    tipoDado: "TIMESTAMP",
    metricaInfluenciada: "Marco 5: Liberação de Órgãos Anuentes",
    paineisAfetados: ["Lead Time Liberação", "Timeline da Ficha"],
    relevancia: "Alta",
    descricaoRegra: "Evento IM0034 no FComex: Emissão do Termo de Liberação pelos órgãos anuentes (MAPA, etc.) autorizando entrega.",
    impactoSeNulo: "Utiliza desembaraço como referência de liberação.",
    exemploDado: "2026-05-08 18:40:00"
  },
  {
    id: "AUD-18",
    nomeCampoView: "IM0036_SAIDA_RECINTO_ALFANDEGA",
    tipoDado: "TIMESTAMP",
    metricaInfluenciada: "Marco 6: Conclusão e Saída do Recinto",
    paineisAfetados: ["Lead Time Total de Ciclo", "Status Concluído", "Timeline da Ficha"],
    relevancia: "Crítica",
    descricaoRegra: "Evento IM0036 no FComex: Carregamento no veículo de entrega e saída física da mercadoria do terminal/recinto.",
    impactoSeNulo: "Processo aguardando carregamento ou saída do recinto.",
    exemploDado: "2026-05-08 19:00:00"
  }
];

interface AuditViewMappingPageProps {
  onBack: () => void;
  language?: Language;
}

export function AuditViewMappingPage({ onBack, language = "pt" }: AuditViewMappingPageProps) {
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedRelevance, setSelectedRelevance] = useState<string>("TODAS");

  const filteredMappings = AUDIT_MAPPINGS.filter(m => {
    const matchesSearch = 
      m.nomeCampoView.toLowerCase().includes(searchTerm.toLowerCase()) ||
      m.metricaInfluenciada.toLowerCase().includes(searchTerm.toLowerCase()) ||
      m.descricaoRegra.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesRelevance = selectedRelevance === "TODAS" || m.relevancia === selectedRelevance;
    return matchesSearch && matchesRelevance;
  });

  return (
    <div className="space-y-6 animate-fadeIn font-sans pb-12">
      {/* Topo com botão voltar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-800">
        <div className="flex items-center gap-3">
          <button 
            onClick={onBack}
            className="p-2.5 rounded-xl bg-slate-900 border border-slate-700 text-slate-300 hover:text-white hover:border-blue-500 transition-all shadow-sm"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-[10px] font-mono font-bold uppercase tracking-widest text-blue-400 bg-blue-950 px-2 py-0.5 rounded border border-blue-800/60">
                Auditoria de Dados & Dicionário de Campos
              </span>
              <span className="text-[10px] font-mono text-emerald-400 bg-emerald-950 px-2 py-0.5 rounded border border-emerald-800/60 font-bold">
                Savoy_FCOMEX_IMPO
              </span>
            </div>
            <h1 className="text-2xl font-black text-white mt-1">
              Mapeamento de Campos BigQuery x Regras de KPIs
            </h1>
            <p className="text-xs text-slate-400">
              Tabela de Origem: <code className="text-blue-300 font-mono">warehouse-pibernat.Clientes_impo.Savoy_FCOMEX_IMPO</code> (2.319 processos mapeados)
            </p>
          </div>
        </div>
      </div>

      {/* Barra de Filtros da Auditoria */}
      <div className="p-4 rounded-xl bg-slate-900/80 border border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
          <input 
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Filtrar campos ou métricas..."
            className="w-full pl-9 pr-3 py-2 rounded-lg bg-slate-950 border border-slate-700 text-xs text-slate-200 focus:outline-none focus:border-blue-500"
          />
        </div>

        <div className="flex items-center gap-2">
          <span className="text-xs font-mono text-slate-400">Relevância:</span>
          {["TODAS", "Crítica", "Alta", "Média"].map(rel => (
            <button
              key={rel}
              onClick={() => setSelectedRelevance(rel)}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                selectedRelevance === rel 
                  ? "bg-blue-600 text-white shadow-md shadow-blue-600/30"
                  : "bg-slate-950 text-slate-400 hover:text-white border border-slate-800"
              }`}
            >
              {rel}
            </button>
          ))}
        </div>
      </div>

      {/* Lista de Campos Mapeados */}
      <div className="space-y-3">
        {filteredMappings.map((m) => (
          <div 
            key={m.id}
            className="p-4 rounded-xl bg-slate-900/70 border border-slate-800 hover:border-slate-700 transition-all space-y-3"
          >
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-2 border-b border-slate-800/60">
              <div className="flex items-center gap-3">
                <span className="font-mono text-xs font-black text-blue-400 bg-blue-950 px-2 py-0.5 rounded border border-blue-900">
                  {m.id}
                </span>
                <span className="font-mono text-sm font-bold text-white">
                  {m.nomeCampoView}
                </span>
                <span className="text-[11px] font-mono text-slate-400 px-2 py-0.5 rounded bg-slate-800">
                  {m.tipoDado}
                </span>
              </div>

              <div className="flex items-center gap-2">
                <span className={`text-[10px] font-mono font-bold uppercase px-2.5 py-0.5 rounded border ${
                  m.relevancia === "Crítica" ? "bg-rose-950 text-rose-300 border-rose-800/60" :
                  m.relevancia === "Alta" ? "bg-amber-950 text-amber-300 border-amber-800/60" :
                  "bg-slate-800 text-slate-300 border-slate-700"
                }`}>
                  Relevância {m.relevancia}
                </span>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
              <div>
                <span className="text-[11px] font-mono text-slate-400 uppercase block mb-1">Métrica & Regra Operacional:</span>
                <p className="text-slate-200 font-medium leading-relaxed">{m.descricaoRegra}</p>
                <div className="mt-2 text-[11px] font-mono text-cyan-300">
                  Métrica Influenciada: <strong>{m.metricaInfluenciada}</strong>
                </div>
              </div>

              <div className="space-y-1.5">
                <div>
                  <span className="text-[11px] font-mono text-slate-400 uppercase block mb-1">Tratamento de Exceção (Se Nulo):</span>
                  <p className="text-slate-400 text-xs italic">{m.impactoSeNulo}</p>
                </div>
                <div className="pt-1">
                  <span className="text-[11px] font-mono text-slate-400 uppercase block mb-1">Paineis Afetados:</span>
                  <div className="flex flex-wrap gap-1">
                    {m.paineisAfetados.map((p, i) => (
                      <span key={i} className="px-2 py-0.5 rounded bg-slate-950 text-slate-300 border border-slate-800 text-[10px] font-mono">
                        {p}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
