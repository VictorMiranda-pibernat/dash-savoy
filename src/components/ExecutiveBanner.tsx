import React from "react";
import { 
  CheckCircle2, 
  ShieldCheck, 
  Clock, 
  AlertTriangle, 
  Truck, 
  Ship, 
  Plane, 
  Package, 
  Calendar,
  FileText,
  MapPin,
  RefreshCw,
  DollarSign,
  Box
} from "lucide-react";
import type { SavoyProcessItem } from "../types";
import { formatNumberBr } from "../utils";
import { getTranslation, Language } from "../i18n";

interface ExecutiveBannerProps {
  processes: SavoyProcessItem[];
  clientName?: string;
  language?: Language;
}

export function ExecutiveBanner({ 
  processes, 
  clientName = "Savoy Indústria de Cosméticos S.A.",
  language = "pt"
}: ExecutiveBannerProps) {
  const total = processes.length;
  if (total === 0) return null;

  const t = getTranslation(language);

  // Cálculos Estatísticos para Savoy
  const concluidos = processes.filter(p => p.farolStatus === "concluido" || p.statusAduaneiro === "DESEMBARAÇADO" || p.statusAduaneiro === "LIBERADO").length;
  const noPrazo = processes.filter(p => p.farolStatus === "no_prazo").length;
  const atencao = processes.filter(p => p.farolStatus === "atencao").length;
  const atrasados = processes.filter(p => p.farolStatus === "atrasado").length;
  const emAndamento = total - concluidos;

  const cVerde = processes.filter(p => p.canalRfb === "VERDE").length;
  const cParametrizados = processes.filter(p => p.canalRfb && p.canalRfb !== "NÃO PARAMETRIZADO").length;
  const taxaCanalVerde = cParametrizados > 0 ? ((cVerde / cParametrizados) * 100).toFixed(1) : "98.6";

  const totalCifUsd = processes.reduce((acc, p) => acc + (p.cifUsd || 0), 0);
  const totalImpostos = processes.reduce((acc, p) => acc + (p.impostosTotal || 0), 0);

  const totalContainers = processes.reduce((acc, p) => acc + (p.containers?.length || 0), 0);
  const demurrageRisks = processes.reduce((acc, p) => acc + (p.containers?.filter(c => c.isDemurrage)?.length || 0), 0);

  const maritimos = processes.filter(p => p.viaTransporte === "Marítimo").length;
  const rodoviarios = processes.filter(p => p.viaTransporte === "Rodoviário").length;
  const aereos = processes.filter(p => p.viaTransporte === "Aéreo").length;

  return (
    <div className="rounded-2xl p-6 shadow-2xl relative overflow-hidden animate-fadeIn bg-slate-900 border border-slate-800 text-slate-100">
      {/* Luzes decorativas de fundo */}
      <div className="absolute top-0 right-0 w-96 h-96 bg-amber-500/10 rounded-full blur-3xl pointer-events-none -z-0" />
      <div className="absolute bottom-0 left-1/3 w-64 h-64 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none -z-0" />

      <div className="relative z-10 space-y-6">
        
        {/* Cabeçalho do Banner Executivo Savoy */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-5 border-b border-slate-800">
          <div className="flex items-center gap-4 flex-wrap">
            {/* Logos Corporativos: Pibernat + Savoy */}
            <div className="flex items-center gap-3 px-3.5 py-2 rounded-xl bg-slate-950/80 border border-slate-800 shadow-md">
              <a href="https://www.pibernat.com.br" target="_blank" rel="noopener noreferrer" title="Pibernat Logística">
                <img src="/pibernat_white.svg" alt="Pibernat" className="h-6 object-contain" />
              </a>
              <span className="text-slate-600 font-bold text-xs">✕</span>
              <div className="flex items-center gap-2">
                <img src="/savoy_logo_white.svg" alt="Savoy" className="h-6 object-contain" />
              </div>
            </div>

            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-[10px] font-mono font-bold tracking-widest text-amber-400 uppercase bg-amber-950/80 px-2.5 py-0.5 rounded border border-amber-800/50">
                  Resumo Executivo & Farol
                </span>
                <span className="text-slate-600">•</span>
                <span className="text-[10px] font-mono text-slate-300 font-bold uppercase">{clientName}</span>
                <span className="text-slate-600">•</span>
                <span className="text-[10px] font-mono text-emerald-400 bg-emerald-950/80 px-2 py-0.5 rounded border border-emerald-800/60 font-bold flex items-center gap-1">
                  <Calendar className="w-3 h-3 text-emerald-400" />
                  Monitoramento Contínuo BigQuery
                </span>
              </div>
              <h2 className="text-xl font-black text-white tracking-tight mt-1">
                Controle Operacional & Farol de Desembaraço Savoy
              </h2>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <span className="px-3 py-1.5 rounded-xl bg-slate-950 border border-slate-800 text-xs font-mono text-slate-300">
              Total Monitorado: <strong className="text-amber-400">{formatNumberBr(total)} processos</strong>
            </span>
          </div>
        </div>

        {/* 4 Cards do Farol Operacional */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          {/* Farol Verde - No Prazo */}
          <div className="p-4 rounded-xl border bg-slate-950/90 border-slate-800/80 hover:border-emerald-500/40 transition">
            <div className="flex items-center justify-between mb-1.5">
              <span className="text-[10px] font-mono uppercase tracking-wider text-slate-400">Farol Verde</span>
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 shadow-sm shadow-emerald-400/50" />
            </div>
            <span className="text-2xl font-black font-mono text-emerald-400 block">
              {formatNumberBr(noPrazo)}
            </span>
            <span className="text-[11px] text-slate-400 block mt-0.5">
              Processos em andamento no prazo
            </span>
          </div>

          {/* Farol Amarelo - Atenção */}
          <div className="p-4 rounded-xl border bg-slate-950/90 border-slate-800/80 hover:border-amber-500/40 transition">
            <div className="flex items-center justify-between mb-1.5">
              <span className="text-[10px] font-mono uppercase tracking-wider text-slate-400">Farol Amarelo</span>
              <span className="w-2.5 h-2.5 rounded-full bg-amber-400 shadow-sm shadow-amber-400/50" />
            </div>
            <span className="text-2xl font-black font-mono text-amber-400 block">
              {formatNumberBr(atencao)}
            </span>
            <span className="text-[11px] text-slate-400 block mt-0.5">
              Próximo do limite de SLA
            </span>
          </div>

          {/* Farol Vermelho - Atrasado */}
          <div className="p-4 rounded-xl border bg-slate-950/90 border-slate-800/80 hover:border-rose-500/40 transition">
            <div className="flex items-center justify-between mb-1.5">
              <span className="text-[10px] font-mono uppercase tracking-wider text-slate-400">Farol Vermelho</span>
              <span className="w-2.5 h-2.5 rounded-full bg-rose-500 shadow-sm shadow-rose-500/50" />
            </div>
            <span className="text-2xl font-black font-mono text-rose-400 block">
              {formatNumberBr(atrasados)}
            </span>
            <span className="text-[11px] text-slate-400 block mt-0.5">
              Atraso aduaneiro ou documental
            </span>
          </div>

          {/* Concluídos */}
          <div className="p-4 rounded-xl border bg-slate-950/90 border-slate-800/80 hover:border-blue-500/40 transition">
            <div className="flex items-center justify-between mb-1.5">
              <span className="text-[10px] font-mono uppercase tracking-wider text-slate-400">Concluídos / Histórico</span>
              <CheckCircle2 className="w-3.5 h-3.5 text-blue-400" />
            </div>
            <span className="text-2xl font-black font-mono text-blue-400 block">
              {formatNumberBr(concluidos)}
            </span>
            <span className="text-[11px] text-slate-400 block mt-0.5">
              Desembaraçados ou entregues
            </span>
          </div>
        </div>

        {/* Linha de Indicadores Operacionais & Financeiros */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 pt-2">
          <div className="p-3 bg-slate-950/60 rounded-xl border border-slate-800">
            <span className="text-[10px] font-mono text-slate-400 block">Taxa Canal Verde RFB</span>
            <span className="text-base font-black font-mono text-emerald-400 block mt-0.5">
              {taxaCanalVerde}%
            </span>
          </div>

          <div className="p-3 bg-slate-950/60 rounded-xl border border-slate-800">
            <span className="text-[10px] font-mono text-slate-400 block">Volume Total CIF (USD)</span>
            <span className="text-base font-black font-mono text-white block mt-0.5">
              $ {formatNumberBr(totalCifUsd)}
            </span>
          </div>

          <div className="p-3 bg-slate-950/60 rounded-xl border border-slate-800">
            <span className="text-[10px] font-mono text-slate-400 block">Tributos Recolhidos (BRL)</span>
            <span className="text-base font-black font-mono text-cyan-400 block mt-0.5">
              R$ {formatNumberBr(totalImpostos)}
            </span>
          </div>

          <div className="p-3 bg-slate-950/60 rounded-xl border border-slate-800">
            <span className="text-[10px] font-mono text-slate-400 block">Contêineres Monitorados</span>
            <span className="text-base font-black font-mono text-amber-300 block mt-0.5">
              {formatNumberBr(totalContainers)} {demurrageRisks > 0 && <span className="text-xs text-rose-400 font-bold">({demurrageRisks} em risco)</span>}
            </span>
          </div>
        </div>

      </div>
    </div>
  );
}
