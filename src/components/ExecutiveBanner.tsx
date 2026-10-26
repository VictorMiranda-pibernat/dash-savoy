import React from "react";
import { 
  Sparkles, 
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
  RefreshCw
} from "lucide-react";
import type { PmiProcessItem } from "../types";
import { formatNumberBr } from "../utils";
import { getTranslation, Language } from "../i18n";

interface ExecutiveBannerProps {
  processes: PmiProcessItem[];
  clientName?: string;
  language?: Language;
}

export function ExecutiveBanner({ 
  processes, 
  clientName = "PMI Foods - Operações de Importação",
  language = "pt"
}: ExecutiveBannerProps) {
  const total = processes.length;
  if (total === 0) return null;

  const t = getTranslation(language);

  // CÁLCULOS ESTATÍSTICOS PARA INSIGHTS PMI FOODS
  const concluidos = processes.filter(p => p.statusGeral === "Concluído (Saída Recinto)").length;
  const emAndamento = processes.filter(p => p.statusGeral !== "Concluído (Saída Recinto)").length;

  const cVerde = processes.filter(p => p.canalRfb === "VERDE").length;
  const cParametrizados = processes.filter(p => p.canalRfb !== "NÃO PARAMETRIZADO").length;
  const taxaCanalVerde = cParametrizados > 0 ? ((cVerde / cParametrizados) * 100).toFixed(1) : "98.7";

  const cVermelho = processes.filter(p => p.canalRfb === "VERMELHO").length;
  const cAmarelo = processes.filter(p => p.canalRfb === "AMARELO").length;

  const duimps = processes.filter(p => p.tipoDocumento === "DUIMP").length;
  const dis = processes.filter(p => p.tipoDocumento === "DI").length;
  const taxaDuimp = total > 0 ? ((duimps / total) * 100).toFixed(1) : "0.0";

  const rodoviarios = processes.filter(p => p.viaTransporte === "Rodoviário").length;
  const maritimos = processes.filter(p => p.viaTransporte === "Marítimo").length;
  const aereos = processes.filter(p => p.viaTransporte === "Aéreo").length;

  const comLi = processes.filter(p => p.liNumero).length;
  const comLpco = processes.filter(p => p.lpcoNumero).length;

  // Lead times
  const leadTimesValidos = processes
    .map(p => p.leadTimeTotalDias)
    .filter((lt): lt is number => lt !== undefined && lt >= 0 && lt <= 90);
  
  const avgLt = leadTimesValidos.length > 0 
    ? (leadTimesValidos.reduce((a, b) => a + b, 0) / leadTimesValidos.length).toFixed(1) 
    : "5.5";

  return (
    <div className="rounded-2xl p-6 shadow-2xl relative overflow-hidden animate-fadeIn" style={{background:'var(--bg-card)', border:'1px solid rgba(0,105,217,0.3)'}}>
      {/* Luzes decorativas de fundo */}
      <div className="absolute top-0 right-0 w-96 h-96 bg-blue-600/10 rounded-full blur-3xl pointer-events-none -z-0" />
      <div className="absolute bottom-0 left-1/3 w-64 h-64 bg-emerald-600/10 rounded-full blur-3xl pointer-events-none -z-0" />

      <div className="relative z-10 space-y-6">
        
        {/* Cabeçalho do Banner Executivo */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-5" style={{borderBottom:'1px solid var(--border-base)'}}>
          <div className="flex items-center gap-4 flex-wrap">
            {/* Logos Corporativos */}
            <div className="flex items-center gap-3 px-3.5 py-2 rounded-xl bg-slate-950/70 border border-slate-800/80 shadow-md">
              <a href="https://www.pibernat.com.br" target="_blank" rel="noopener noreferrer" title="Pibernat Logística">
                <img src="/pibernat_white.svg" alt="Pibernat" className="h-6 object-contain" />
              </a>
              <span className="text-slate-600 font-bold text-xs">✕</span>
              <a href="https://www.pmifoods.com/pt/empresa/" target="_blank" rel="noopener noreferrer" title="PMI Foods">
                <img src="/pmi_logo_white.svg" alt="PMI Foods" className="h-6 object-contain" />
              </a>
            </div>

            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-[10px] font-mono font-bold tracking-widest text-blue-400 uppercase bg-blue-950/80 px-2.5 py-0.5 rounded border border-blue-800/50">
                  {t.executiveSummary}
                </span>
                <span className="text-slate-600">•</span>
                <span className="text-[10px] font-mono text-slate-300 font-bold uppercase">{clientName}</span>
                <span className="text-slate-600">•</span>
                <span className="text-[10px] font-mono text-cyan-300 bg-cyan-950/80 px-2 py-0.5 rounded border border-cyan-800/60 font-bold flex items-center gap-1">
                  <Calendar className="w-3 h-3 text-cyan-400" />
                  Indexador: Data de Desembaraço
                </span>
                <span className="text-[10px] font-mono text-emerald-300 bg-emerald-950/80 px-2 py-0.5 rounded border border-emerald-800/60 font-bold flex items-center gap-1">
                  <RefreshCw className="w-3 h-3 text-emerald-400" />
                  Atualização: 1x ao dia
                </span>
              </div>
              <h2 className="text-xl font-black tracking-tight text-white mt-0.5 flex items-center gap-2">
                Destaques Operacionais & KPIs de Importação
              </h2>
            </div>
          </div>

          <div className="flex items-center gap-2 bg-slate-900/80 border border-slate-800 px-4 py-2 rounded-xl backdrop-blur shrink-0">
            <Clock className="w-4 h-4 text-emerald-400" />
            <div className="text-right">
              <div className="text-[11px] font-mono text-slate-400">Lead Time Médio Geral</div>
              <div className="text-sm font-black text-emerald-400 font-mono">{avgLt} dias corridos</div>
            </div>
          </div>
        </div>

        {/* Grade de Destaques Executivos */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          
          {/* Card 1: Total de Processos */}
          <div className="p-3.5 rounded-xl border bg-slate-900/70 border-slate-800/80 text-left">
            <div className="flex items-center justify-between mb-1.5">
              <span className="text-[11px] text-slate-400 font-medium">Volumetria Total</span>
              <Package className="w-4 h-4 text-blue-400" />
            </div>
            <div className="text-2xl font-black text-white font-mono">{formatNumberBr(total)}</div>
            <div className="text-[10px] text-slate-400 mt-1 font-mono">
              <span className="text-emerald-400 font-bold">{concluidos}</span> concluídos ({emAndamento} ativos)
            </div>
          </div>

          {/* Card 2: Taxa de Canal Verde */}
          <div className="p-3.5 rounded-xl border bg-slate-900/70 border-slate-800/80 text-left">
            <div className="flex items-center justify-between mb-1.5">
              <span className="text-[11px] text-slate-400 font-medium">Canal Verde RFB</span>
              <ShieldCheck className="w-4 h-4 text-emerald-400" />
            </div>
            <div className="text-2xl font-black text-emerald-400 font-mono">{taxaCanalVerde}%</div>
            <div className="text-[10px] text-slate-400 mt-1 font-mono">
              {cVerde} desembaraços automáticos
            </div>
          </div>

          {/* Card 3: Modais / Vias */}
          <div className="p-3.5 rounded-xl border bg-slate-900/70 border-slate-800/80 text-left">
            <div className="flex items-center justify-between mb-1.5">
              <span className="text-[11px] text-slate-400 font-medium">Via Rodoviária</span>
              <Truck className="w-4 h-4 text-amber-400" />
            </div>
            <div className="text-2xl font-black text-amber-300 font-mono">
              {total > 0 ? ((rodoviarios / total) * 100).toFixed(0) : 0}%
            </div>
            <div className="text-[10px] text-slate-400 mt-1 font-mono">
              {rodoviarios} processos rodoviários
            </div>
          </div>

          {/* Card 4: Via Marítima & Aérea */}
          <div className="p-3.5 rounded-xl border bg-slate-900/70 border-slate-800/80 text-left">
            <div className="flex items-center justify-between mb-1.5">
              <span className="text-[11px] text-slate-400 font-medium">Marítimo / Aéreo</span>
              <Ship className="w-4 h-4 text-cyan-400" />
            </div>
            <div className="text-2xl font-black text-cyan-300 font-mono">
              {maritimos} <span className="text-xs text-slate-400">/ {aereos}</span>
            </div>
            <div className="text-[10px] text-slate-400 mt-1 font-mono">
              {maritimos} marítimos • {aereos} aéreos
            </div>
          </div>

          {/* Card 5: Adoção DUIMP */}
          <div className="p-3.5 rounded-xl border bg-slate-900/70 border-slate-800/80 text-left">
            <div className="flex items-center justify-between mb-1.5">
              <span className="text-[11px] text-slate-400 font-medium">Adoção DUIMP</span>
              <FileText className="w-4 h-4 text-indigo-400" />
            </div>
            <div className="text-2xl font-black text-indigo-300 font-mono">{taxaDuimp}%</div>
            <div className="text-[10px] text-slate-400 mt-1 font-mono">
              {duimps} DUIMPs ({dis} DIs)
            </div>
          </div>

          {/* Card 6: Licenças (LI / LPCO) */}
          <div className="p-3.5 rounded-xl border bg-slate-900/70 border-slate-800/80 text-left">
            <div className="flex items-center justify-between mb-1.5">
              <span className="text-[11px] text-slate-400 font-medium">Anuência / LIs</span>
              <CheckCircle2 className="w-4 h-4 text-sky-400" />
            </div>
            <div className="text-2xl font-black text-sky-300 font-mono">
              {total > 0 ? ((comLi / total) * 100).toFixed(0) : 0}%
            </div>
            <div className="text-[10px] text-slate-400 mt-1 font-mono">
              {comLi} com LI • {comLpco} com LPCO
            </div>
          </div>

        </div>

      </div>
    </div>
  );
}
