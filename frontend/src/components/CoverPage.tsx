import React from "react";
import {
  Activity,
  ArrowRight,
  BarChart3,
  Box,
  ClipboardList,
  ShieldCheck,
} from "lucide-react";

export type CoverTargetTab =
  | "follow-operacional"
  | "visao-geral"
  | "armazenagem"
  | "processos";

interface CoverPageProps {
  onEnter: (targetTab?: CoverTargetTab) => void;
}

export const CoverPage: React.FC<CoverPageProps> = ({ onEnter }) => {
  const pillars: {
    id: CoverTargetTab;
    title: string;
    desc: string;
    icon: React.ReactNode;
  }[] = [
    {
      id: "follow-operacional",
      title: "Farol Operacional (SLA)",
      desc: "Semáforo de criticidade em dias úteis, prazos por etapa e alertas de SLA.",
      icon: <Activity className="w-5 h-5 text-[#f5b800]" />,
    },
    {
      id: "visao-geral",
      title: "Visão Geral & KPIs",
      desc: "Consolidado de volumetria, lead times, canais RFB, modais e valores CIF.",
      icon: <BarChart3 className="w-5 h-5 text-[#f5b800]" />,
    },
    {
      id: "armazenagem",
      title: "Controle de Armazenagem",
      desc: "Estadia em recinto alfandegado, períodos de cobrança e risco de demurrage.",
      icon: <Box className="w-5 h-5 text-[#f5b800]" />,
    },
    {
      id: "processos",
      title: "Processos & Auditoria",
      desc: "Rastreabilidade completa por processo, DI/DUIMP, faturas, containers e BigQuery.",
      icon: <ClipboardList className="w-5 h-5 text-[#f5b800]" />,
    },
  ];

  return (
    <div className="min-h-screen relative overflow-hidden bg-gradient-to-br from-[#051224] via-[#08203e] to-[#0d335c] text-white flex flex-col justify-between font-sans">
      <div className="pointer-events-none absolute -top-40 -right-40 w-[520px] h-[520px] rounded-full bg-[#f5b800]/10 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-48 -left-40 w-[520px] h-[520px] rounded-full bg-blue-400/10 blur-3xl" />

      <header className="relative z-10 max-w-6xl w-full mx-auto px-6 pt-8 flex flex-wrap items-center justify-between gap-4">
        <div className="inline-flex items-center gap-4 bg-white/95 px-5 py-2.5 rounded-2xl shadow-lg">
          <img
            src="/logos/pibernat-dark.svg"
            alt="Pibernat Logística"
            className="h-7 w-auto object-contain"
          />
          <span className="h-5 w-px bg-slate-300" />
          <img
            src="/logos/savoy.svg"
            alt="Savoy Indústria de Cosméticos"
            className="h-7 w-auto object-contain"
          />
        </div>

        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/10 border border-white/15 text-xs font-medium text-blue-100 backdrop-blur-sm">
          <ShieldCheck className="w-4 h-4 text-[#f5b800]" />
          <span>Operações de Importação • Farol SLA & BigQuery</span>
        </div>
      </header>

      <main className="relative z-10 max-w-6xl w-full mx-auto px-6 py-12 flex-1 flex flex-col justify-center">
        <div className="max-w-3xl">
          <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.2em] text-[#f5b800] mb-4">
            <span className="w-6 h-0.5 bg-[#f5b800]" />
            Gestão Estratégica de Importações — Savoy
          </div>

          <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight leading-tight text-white">
            Painel Executivo
            <span className="block text-[#f5b800] mt-1">KPIs & Farol Savoy</span>
          </h1>

          <p className="mt-5 text-base sm:text-lg text-blue-100/90 leading-relaxed max-w-2xl">
            Monitoramento integrado de processos de importação, semáforo operacional (Farol SLA em dias úteis),
            controle de armazenagem e demurrage, parametrização RFB e governança das 7 views no BigQuery.
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-4">
            <button
              onClick={() => onEnter("follow-operacional")}
              className="group inline-flex items-center gap-3 bg-[#f5b800] hover:bg-[#e5ab00] text-[#071930] font-bold text-sm sm:text-base px-7 py-3.5 rounded-xl shadow-lg shadow-amber-500/20 transition-all cursor-pointer"
            >
              <span>Acessar Painel</span>
              <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
            </button>

            <button
              onClick={() => onEnter("visao-geral")}
              className="inline-flex items-center gap-2 px-5 py-3.5 rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 text-sm font-semibold text-white transition-all cursor-pointer backdrop-blur-sm"
            >
              <BarChart3 className="w-4 h-4 text-[#f5b800]" />
              <span>Ir para Visão Geral (KPIs)</span>
            </button>
          </div>
        </div>

        <div className="mt-12 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {pillars.map((p) => (
            <button
              key={p.id}
              onClick={() => onEnter(p.id)}
              className="group text-left p-5 rounded-2xl bg-white/[0.06] hover:bg-white/[0.11] border border-white/10 hover:border-[#f5b800]/50 transition-all cursor-pointer backdrop-blur-sm"
            >
              <div className="w-10 h-10 rounded-xl bg-white/10 flex items-center justify-center mb-3 group-hover:scale-105 transition-transform">
                {p.icon}
              </div>
              <div className="text-sm font-bold text-white flex items-center justify-between gap-2">
                <span>{p.title}</span>
                <ArrowRight className="w-3.5 h-3.5 text-[#f5b800] opacity-0 group-hover:opacity-100 transition-opacity" />
              </div>
              <p className="mt-1.5 text-xs text-blue-100/75 leading-relaxed">
                {p.desc}
              </p>
            </button>
          ))}
        </div>
      </main>

      <footer className="relative z-10 max-w-6xl w-full mx-auto px-6 py-5 border-t border-white/10 flex flex-wrap items-center justify-between gap-3 text-xs text-blue-200/70">
        <span>Pibernat Logística • Savoy Indústria de Cosméticos S.A.</span>
        <span className="font-mono">7 Views BigQuery • warehouse-pibernat</span>
      </footer>
    </div>
  );
};
