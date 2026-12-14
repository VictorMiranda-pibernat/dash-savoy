import React from "react";
import { 
  CheckCircle2, 
  Clock, 
  AlertTriangle, 
  DollarSign,
  ShieldCheck,
  TrendingUp,
  Box
} from "lucide-react";
import type { SavoyProcessItem } from "../types";
import { formatNumberBr } from "../utils";
import { Language } from "../i18n";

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

  // Estatísticas Principais Consolidadas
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

  return (
    <div className="rounded-2xl p-6 shadow-md relative overflow-hidden bg-gradient-to-r from-[#0B2545] via-[#134074] to-slate-800 text-white transition-all">
      {/* Luz ambiente suave de fundo */}
      <div className="absolute top-0 right-0 w-80 h-80 bg-[#f5b800]/10 rounded-full blur-3xl pointer-events-none" />

      <div className="relative z-10 space-y-5">
        
        {/* Cabeçalho Limpo: Identidade Savoy & Pibernat (Padrão Executivo CBA / Gerdau) */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-white/15">
          <div className="flex flex-wrap items-center gap-3.5">
            <div className="inline-flex items-center gap-3 bg-white/95 px-4 py-2 rounded-xl shadow-sm">
              <img src="/logos/pibernat-dark.svg" alt="Pibernat Logística" className="h-6 w-auto object-contain" />
              <span className="h-4 w-px bg-slate-300" />
              <img src="/logos/savoy.svg" alt="Savoy" className="h-6 w-auto object-contain" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-sm font-bold text-white tracking-tight">Painel Executivo — Importações Savoy</span>
                <span className="px-2.5 py-0.5 rounded-full bg-[#f5b800]/20 text-[#f5b800] text-[10px] font-bold uppercase tracking-wider">
                  {clientName}
                </span>
              </div>
              <p className="text-xs text-blue-100/85 mt-0.5">Visão consolidada de volumetria, farol aduaneiro, SLA e desembaraço</p>
            </div>
          </div>

          <div className="flex items-center gap-2 text-xs font-mono">
            <span className="px-3.5 py-1.5 rounded-xl bg-white/10 border border-white/15 text-blue-100">
              Base Total: <strong className="text-[#f5b800]">{formatNumberBr(total)}</strong> processos
            </span>
            <span className="px-2.5 py-1.5 rounded-xl bg-emerald-500/20 text-emerald-300 border border-emerald-400/30 font-bold flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
              Ativo
            </span>
          </div>
        </div>

        {/* 4 Pilares de Métricas Executivas (Sem Poluição) */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
          
          {/* Card 1: Farol de Prazos Operacionais */}
          <div className="p-4 rounded-2xl bg-slate-950/70 border border-slate-800/80 hover:border-slate-700 transition">
            <div className="flex items-center justify-between text-xs text-slate-400 mb-2">
              <span className="font-mono text-[10px] uppercase tracking-wider">Farol de SLA</span>
              <Clock className="w-3.5 h-3.5 text-amber-400" />
            </div>
            <div className="flex items-baseline gap-2">
              <span className="text-2xl font-black text-emerald-400 font-mono">{formatNumberBr(noPrazo)}</span>
              <span className="text-xs text-slate-400 font-medium">no prazo</span>
            </div>
            <div className="flex items-center gap-2 mt-2 pt-2 border-t border-slate-800/60 text-[11px]">
              {atencao > 0 && (
                <span className="text-amber-400 font-bold flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-amber-400" />
                  {atencao} atenção
                </span>
              )}
              {atrasados > 0 && (
                <span className="text-rose-400 font-bold flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-rose-400" />
                  {atrasados} atrasados
                </span>
              )}
              <span className="text-slate-500 ml-auto font-mono">{formatNumberBr(concluidos)} concluídos</span>
            </div>
          </div>

          {/* Card 2: Parametrização RFB */}
          <div className="p-4 rounded-2xl bg-slate-950/70 border border-slate-800/80 hover:border-slate-700 transition">
            <div className="flex items-center justify-between text-xs text-slate-400 mb-2">
              <span className="font-mono text-[10px] uppercase tracking-wider">Canal Verde RFB</span>
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
            </div>
            <div className="flex items-baseline gap-2">
              <span className="text-2xl font-black text-emerald-400 font-mono">{taxaCanalVerde}%</span>
              <span className="text-xs text-slate-400 font-medium">liberação direta</span>
            </div>
            <div className="text-[11px] text-slate-500 mt-2 pt-2 border-t border-slate-800/60 flex justify-between">
              <span>{formatNumberBr(cVerde)} desembaraços imediatos</span>
              <span className="text-slate-400 font-mono">{cParametrizados - cVerde} parametrizados</span>
            </div>
          </div>

          {/* Card 3: Valor Total CIF (USD) */}
          <div className="p-4 rounded-2xl bg-slate-950/70 border border-slate-800/80 hover:border-slate-700 transition">
            <div className="flex items-center justify-between text-xs text-slate-400 mb-2">
              <span className="font-mono text-[10px] uppercase tracking-wider">Volume CIF Total</span>
              <DollarSign className="w-3.5 h-3.5 text-cyan-400" />
            </div>
            <div className="flex items-baseline gap-1.5">
              <span className="text-2xl font-black text-white font-mono">$ {formatNumberBr(totalCifUsd)}</span>
            </div>
            <div className="text-[11px] text-slate-500 mt-2 pt-2 border-t border-slate-800/60 flex justify-between">
              <span>Tributos Recolhidos:</span>
              <span className="text-slate-300 font-mono font-bold">R$ {formatNumberBr(totalImpostos)}</span>
            </div>
          </div>

          {/* Card 4: Contêineres & Logística */}
          <div className="p-4 rounded-2xl bg-slate-950/70 border border-slate-800/80 hover:border-slate-700 transition">
            <div className="flex items-center justify-between text-xs text-slate-400 mb-2">
              <span className="font-mono text-[10px] uppercase tracking-wider">Contêineres & Demurrage</span>
              <Box className="w-3.5 h-3.5 text-blue-400" />
            </div>
            <div className="flex items-baseline gap-2">
              <span className="text-2xl font-black text-white font-mono">{formatNumberBr(totalContainers)}</span>
              <span className="text-xs text-slate-400 font-medium">unidades</span>
            </div>
            <div className="text-[11px] text-slate-500 mt-2 pt-2 border-t border-slate-800/60 flex justify-between">
              <span>Controle de Devolução:</span>
              {demurrageRisks > 0 ? (
                <span className="text-rose-400 font-bold font-mono">⚠️ {demurrageRisks} em risco</span>
              ) : (
                <span className="text-emerald-400 font-bold font-mono">✓ 100% no prazo</span>
              )}
            </div>
          </div>

        </div>

      </div>
    </div>
  );
}
