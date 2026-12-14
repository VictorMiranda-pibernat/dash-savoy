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
  ArrowRight,
  MapPin,
  Package
} from "lucide-react";
import type { Language } from "../i18n";

interface OperationalGuidePageProps {
  language?: Language;
}

export function OperationalGuidePage({ language = "pt" }: OperationalGuidePageProps) {
  const [searchTerm, setSearchTerm] = useState("");
  const isEs = language === "es";

  const etapasFluxo = [
    {
      etapa: "1. Trânsito Internacional",
      codigo: "IM0013 → IM0015",
      icon: Truck,
      descricao: "Partida internacional da mercadoria no país de origem (Argentina, Uruguai, Paraguai ou Marítimo) até o ingresso físico no recinto aduaneiro ou porto de atracação.",
      pontosAtencao: "Emissão correta do Conhecimento Internacional (CRT, BL ou AWB) e Manifesto de Carga (MIC-DTA ou CE Mercante).",
      mediaReferencia: "Rodoviário: 1-3 dias • Marítimo: 12-25 dias • Aéreo: 1-2 dias"
    },
    {
      etapa: "2. Presença de Carga & Registro da DI",
      codigo: "IM0015 → IM0023",
      icon: FileText,
      descricao: "Confirmação da presença de carga no recinto alfandegado (SDA/Armazém), verificação documental e transmissão oficial da Declaração de Importação (DI) ou Nova DUIMP no Siscomex.",
      pontosAtencao: "Validação prévia das Licenças de Importação (LI) e Certificados Sanitários (MAPA/ANVISA).",
      mediaReferencia: "2 a 3 dias úteis após presença de carga confirmada"
    },
    {
      etapa: "3. Parametrização & Desembaraço RFB",
      codigo: "IM0023 → IM0028",
      icon: ShieldCheck,
      descricao: "Processamento automático do canal de parametrização da Receita Federal. No Canal Verde, o desembaraço é instantâneo. Nos Canais Amarelo ou Vermelho, ocorre conferência documental e/ou física pelo Auditor-Fiscal.",
      pontosAtencao: "Taxa histórica de Canal Verde na operação Savoy Indústria de Cosméticos supera 98%. Ocorrências de canal vermelho demandam agendamento de vistoria física.",
      mediaReferencia: "Canal Verde: < 24h • Canal Amarelo: 2-3 dias • Canal Vermelho: 3-6 dias"
    },
    {
      etapa: "4. Liberação MAPA & Anuências",
      codigo: "IM0028 → IM0034",
      icon: CheckCircle2,
      descricao: "Para produtos de origem animal e vegetal (carnes, lácteos, sebo, taurina), vistoria e liberação pelo Vigiagro (MAPA) com emissão do Termo de Fiscalização e Liberação da Mercadoria.",
      pontosAtencao: "Cumprimento dos requisitos sanitários internacionais e rastreabilidade dos fabricantes habilitados.",
      mediaReferencia: "1 a 2 dias úteis"
    },
    {
      etapa: "5. Carregamento & Saída do Recinto",
      codigo: "IM0034 → IM0036",
      icon: Clock,
      descricao: "Geração da Nota Fiscal de Entrada / Saída, pagamento de taxas portuárias/armazenagem, agendamento de veículo transportador nacional e saída física do recinto alfandegado.",
      pontosAtencao: "Controle estrito de prazos de estadia para evitar custos desnecessários de armazenagem complementar.",
      mediaReferencia: "1 a 2 dias após liberação"
    }
  ];

  const canaisRfb = [
    {
      canal: "Verde",
      color: "emerald",
      badge: "bg-emerald-950 text-emerald-300 border-emerald-800",
      significado: "Desembaraço Automático",
      acao: "A mercadoria é desembaraçada automaticamente pelo sistema Siscomex sem necessidade de conferência física ou documental.",
      volumeMedio: "98.7% dos processos"
    },
    {
      canal: "Amarelo",
      color: "amber",
      badge: "bg-amber-950 text-amber-300 border-amber-800",
      significado: "Conferência Documental",
      acao: "O Auditor-Fiscal analisa a documentação instrutiva do despacho (faturas comerciais, conhecimentos de transporte, certificados e LIs).",
      volumeMedio: "~1.0% dos processos"
    },
    {
      canal: "Vermelho",
      color: "rose",
      badge: "bg-rose-950 text-rose-300 border-rose-800",
      significado: "Conferência Física + Documental",
      acao: "Ocorre abertura de invólucros, conferência física da carga no recinto e confronto com os documentos declarados.",
      volumeMedio: "< 0.2% dos processos"
    },
    {
      canal: "Cinza",
      color: "slate",
      badge: "bg-slate-950 text-slate-300 border-slate-800",
      significado: "Procedimento Especial de Controle",
      acao: "Exame documental, verificação física e instauração de procedimento para apuração de indícios de fraude ou valoração aduaneira.",
      volumeMedio: "Raríssimo (0%)"
    }
  ];

  return (
    <div className="space-y-8 animate-fadeIn font-sans pb-12">
      {/* Cabeçalho */}
      <div className="pb-4 border-b border-slate-800">
        <div className="flex items-center gap-2 mb-1">
          <span className="text-[10px] font-mono font-bold uppercase tracking-widest text-blue-400 bg-blue-950 px-2 py-0.5 rounded border border-blue-800/60">
            Manual de Boas Práticas Operacionais
          </span>
          <span className="text-[10px] font-mono text-emerald-400 bg-emerald-950 px-2 py-0.5 rounded border border-emerald-800/60 font-bold">
            Savoy Indústria de Cosméticos
          </span>
        </div>
        <h1 className="text-2xl font-black text-white">
          Guia Operacional do Fluxo de Importação & Aduana
        </h1>
        <p className="text-xs text-slate-400">
          Entenda as 5 etapas do fluxo de importação, regras de parametrização da Receita Federal e marcos monitorados
        </p>
      </div>

      {/* Trilha das 5 Etapas do Fluxo de Importação */}
      <div className="space-y-4">
        <h2 className="text-lg font-bold text-white flex items-center gap-2">
          <Layers className="w-5 h-5 text-blue-400" />
          <span>As 5 Etapas do Fluxo Operacional de Importação</span>
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-5 gap-3">
          {etapasFluxo.map((e, idx) => {
            const Icon = e.icon;
            return (
              <div 
                key={idx}
                className="p-4 rounded-2xl bg-slate-900/80 border border-slate-800 hover:border-blue-500/50 transition-all flex flex-col justify-between space-y-3"
              >
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="w-7 h-7 rounded-lg bg-blue-950 text-blue-400 font-mono text-xs font-bold flex items-center justify-center border border-blue-800">
                      0{idx + 1}
                    </span>
                    <span className="text-[10px] font-mono text-slate-400 bg-slate-950 px-2 py-0.5 rounded border border-slate-800">
                      {e.codigo}
                    </span>
                  </div>
                  <h3 className="text-sm font-bold text-white mb-1.5">{e.etapa}</h3>
                  <p className="text-xs text-slate-300 leading-relaxed">{e.descricao}</p>
                </div>

                <div className="pt-2 border-t border-slate-800 text-[11px] font-mono">
                  <span className="text-slate-400 block mb-0.5">Tempo Médio:</span>
                  <span className="text-emerald-400 font-bold">{e.mediaReferencia}</span>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Seção Canais de Parametrização RFB */}
      <div className="space-y-4">
        <h2 className="text-lg font-bold text-white flex items-center gap-2">
          <ShieldCheck className="w-5 h-5 text-emerald-400" />
          <span>Canais de Parametrização da Receita Federal (RFB)</span>
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {canaisRfb.map((c, idx) => (
            <div 
              key={idx}
              className="p-5 rounded-2xl bg-slate-900/70 border border-slate-800 space-y-3 hover:border-slate-700 transition-all"
            >
              <div className="flex items-center justify-between">
                <span className={`text-xs font-mono font-bold uppercase px-2.5 py-0.5 rounded border ${c.badge}`}>
                  Canal {c.canal}
                </span>
                <span className="text-xs font-mono font-bold text-slate-300">
                  {c.volumeMedio}
                </span>
              </div>

              <h3 className="text-sm font-bold text-white">{c.significado}</h3>
              <p className="text-xs text-slate-300 leading-relaxed">{c.acao}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Destaque DUIMP vs DI */}
      <div className="p-6 rounded-2xl bg-gradient-to-br from-slate-900 to-indigo-950/40 border border-indigo-900/50 space-y-3">
        <div className="flex items-center gap-2 text-indigo-400">
          <Sparkles className="w-5 h-5" />
          <h3 className="text-base font-bold text-white">Programa Portal Único Siscomex & Nova DUIMP</h3>
        </div>
        <p className="text-xs text-slate-300 leading-relaxed max-w-4xl">
          A Pibernat Logística já opera ativamente com a Nova Declaração Única de Importação (DUIMP) para o cliente Savoy Indústria de Cosméticos. 
          A DUIMP unifica processos, reduz o tempo médio de liberação de 12 para 5 dias corridos e integra inspeções do MAPA e ANVISA em uma única janela de licenciamento digital (LPCO).
        </p>
      </div>
    </div>
  );
}
