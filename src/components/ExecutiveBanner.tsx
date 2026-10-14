import React from "react";
import { Sparkles, CheckCircle2, ShieldCheck, DollarSign, Clock, AlertTriangle, Truck, Ship, Plane, Package, Receipt, Calendar } from "lucide-react";
import type { LactalisProcessItem } from "../types";
import { formatNumberBr } from "../utils";
import { getTranslation, Language } from "../i18n";

interface ExecutiveBannerProps {
  processes: LactalisProcessItem[];
  clientName?: string;
  language?: Language;
}

export function ExecutiveBanner({ 
  processes, 
  clientName = "Lactalis do Brasil - Divisão Exportação",
  language = "pt"
}: ExecutiveBannerProps) {
  const total = processes.length;
  if (total === 0) return null;

  const t = getTranslation(language);

  // CÁLCULOS ESTATÍSTICOS PARA INSIGHTS LACTALIS
  const embarquesReais = processes.filter(p => !p.isDlv);
  const baseEmbarques = embarquesReais.length > 0 ? embarquesReais : processes;
  const dlvCount = processes.filter(p => p.isDlv).length;

  const entregues = baseEmbarques.filter(p => p.statusGeral === "Entregue");
  const noPrazo = entregues.filter(p => p.otdStatus === "No Prazo").length;
  const otdPct = entregues.length > 0 ? ((noPrazo / entregues.length) * 100).toFixed(1) : "100.0";

  const ddlCumpridos = baseEmbarques.filter(p => p.ddlStatus === "Cumprido").length;
  const ddlPct = ((ddlCumpridos / (baseEmbarques.length || 1)) * 100).toFixed(1);

  const totalTon = baseEmbarques.reduce((acc, p) => acc + p.pesoLiquidoTon, 0);
  const totalFobUsd = baseEmbarques.reduce((acc, p) => acc + (p.valorFobUsd || 0), 0);
  const totalFobBrl = baseEmbarques.reduce((acc, p) => acc + (p.valorFobBrl || (p.valorFobUsd ? p.valorFobUsd * 5.35 : 0)), 0);
  const totalDespesasBrl = processes.reduce((acc, p) => acc + (p.despesasOperacionaisBrl || 0), 0);
  const totalKg = baseEmbarques.reduce((acc, p) => acc + (p.pesoLiquidoKg || 0), 0);
  const avgPricePerKg = totalKg > 0 && totalFobUsd > 0 ? (totalFobUsd / totalKg).toFixed(2) : "2.80";

  const maritimoCount = baseEmbarques.filter(p => p.modal === "Marítimo").length;
  const rodoviarioCount = baseEmbarques.filter(p => p.modal === "Rodoviário").length;
  const aereoCount = baseEmbarques.filter(p => p.modal === "Aéreo").length;

  const ocorrenciasCount = baseEmbarques.filter(p => p.temOcorrencia).length;

  // Detalhamento de Despesas dos Embarques
  const freteIntBrl = processes.reduce((acc, p) => acc + (p.freteInternacionalBrl || 0), 0);
  const freteLocBrl = processes.reduce((acc, p) => acc + (p.freteLocalBrl || 0), 0);
  const taxasBrl = processes.reduce((acc, p) => acc + (p.taxasLocaisBrl || 0), 0);
  const estadiasBrl = processes.reduce((acc, p) => acc + (p.estadiasDetentionBrl || 0), 0);

  // Formatação amigável de valores financeiros
  const formatUsdDisplay = (val: number) => {
    if (val >= 1000000) return `$ ${(val / 1000000).toFixed(2)}M`;
    if (val >= 1000) return `$ ${(val / 1000).toFixed(1)}k`;
    return `$ ${val.toFixed(0)}`;
  };

  const formatBrlDisplay = (val: number) => {
    if (val >= 1000000) return `R$ ${(val / 1000000).toFixed(2)}M`;
    if (val >= 1000) return `R$ ${(val / 1000).toFixed(1)}k`;
    return `R$ ${val.toFixed(0)}`;
  };

  return (
    <div className="rounded-2xl p-6 shadow-2xl relative overflow-hidden animate-fadeIn" style={{background:'var(--bg-card)', border:'1px solid rgba(0,105,217,0.3)'}}>
      {/* Luzes decorativas de fundo */}
      <div className="absolute top-0 right-0 w-96 h-96 bg-blue-600/10 rounded-full blur-3xl pointer-events-none -z-0" />
      <div className="absolute bottom-0 left-1/3 w-64 h-64 bg-emerald-600/10 rounded-full blur-3xl pointer-events-none -z-0" />

      <div className="relative z-10 space-y-6">
        
        {/* Cabeçalho do Banner Executivo */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-5" style={{borderBottom:'1px solid var(--border-base)'}}>
          <div className="flex items-center gap-3">
            <div className="p-3 bg-blue-600/20 border border-blue-500/40 rounded-xl shadow-inner text-blue-400">
              <Sparkles className="w-6 h-6 animate-pulse" />
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-[10px] font-mono font-bold tracking-widest text-blue-400 uppercase bg-blue-950/80 px-2.5 py-0.5 rounded border border-blue-800/50">
                  {t.executiveSummary}
                </span>
                <span className="text-slate-600">•</span>
                <span className="text-[10px] font-mono text-slate-400 uppercase">{clientName}</span>
                <span className="text-slate-600">•</span>
                <span className="text-[10px] font-mono text-cyan-300 bg-cyan-950/80 px-2 py-0.5 rounded border border-cyan-800/60 font-bold flex items-center gap-1">
                  <Calendar className="w-3 h-3 text-cyan-400" />
                  {language === "es" ? "Corte Oficial: Desde Mayo/2026" : "Corte Oficial: Desde Maio/2026"}
                </span>
                {dlvCount > 0 && (
                  <span className="text-[10px] font-mono text-amber-300 bg-amber-950/80 px-2 py-0.5 rounded border border-amber-700/60 font-bold">
                    {baseEmbarques.length} Embarques Reais ({dlvCount} DLVs Ficta)
                  </span>
                )}
              </div>
              <h2 className="text-xl font-black tracking-tight text-white mt-0.5 flex items-center gap-2">
                {language === "es" ? "Destacados de Rendimiento y SLA" : "Destaques de Performance & SLA"}
              </h2>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2 bg-emerald-950/60 border border-emerald-800/50 px-3.5 py-2 rounded-xl text-xs font-mono text-emerald-300 shadow-sm">
              <ShieldCheck className="w-4 h-4 text-emerald-400" />
              <span>{language === "es" ? "Pipeline: Activo y Monitoreado" : "Pipeline: Ativo & Monitorado"}</span>
            </div>
          </div>
        </div>

        {/* Métrica Chips / Destaques em Colunas */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
          
          {/* Card 1: OTD On-Time Delivery */}
          <div className="rounded-xl p-4 flex items-center gap-3.5 transition-all hover:scale-[1.02]" style={{background:'var(--bg-card-alt)', border:'1px solid rgba(160,255,190,0.2)'}}>
            <div className="p-2.5 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 shrink-0">
              <CheckCircle2 className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <span className="text-[10px] font-mono uppercase font-bold truncate block" style={{color:'var(--text-secondary)'}}>
                {t.otdRate}
              </span>
              <div className="text-xl font-black text-emerald-400 font-mono">{otdPct}%</div>
              <span className="text-[10px] text-slate-400 truncate block">
                {noPrazo}/{entregues.length} {language === "es" ? "a tiempo" : "no prazo"}
              </span>
            </div>
          </div>

          {/* Card 2: Cumprimento de DDL */}
          <div className="rounded-xl p-4 flex items-center gap-3.5 transition-all hover:scale-[1.02]" style={{background:'var(--bg-card-alt)', border:'1px solid rgba(59,130,246,0.2)'}}>
            <div className="p-2.5 rounded-xl bg-blue-500/10 border border-blue-500/20 text-blue-400 shrink-0">
              <Clock className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <span className="text-[10px] font-mono uppercase font-bold truncate block" style={{color:'var(--text-secondary)'}}>
                {t.ddlRate}
              </span>
              <div className="text-xl font-black text-blue-300 font-mono">{ddlPct}%</div>
              <span className="text-[10px] text-slate-400 truncate block">
                {ddlCumpridos}/{baseEmbarques.length} {language === "es" ? "gate-ins OK" : "gate-ins OK"}
              </span>
            </div>
          </div>

          {/* Card 3: Volume de Carga (Toneladas) */}
          <div className="rounded-xl p-4 flex items-center gap-3.5 transition-all hover:scale-[1.02]" style={{background:'var(--bg-card-alt)', border:'1px solid rgba(168,85,247,0.2)'}}>
            <div className="p-2.5 rounded-xl bg-purple-500/10 border border-purple-500/20 text-purple-400 shrink-0">
              <Package className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <span className="text-[10px] font-mono uppercase font-bold truncate block" style={{color:'var(--text-secondary)'}}>
                {t.totalVolumeTon}
              </span>
              <div className="text-xl font-black text-purple-300 font-mono truncate" title={`${formatNumberBr(totalTon)} toneladas (${formatNumberBr(totalKg)} kg)`}>
                {formatNumberBr(Math.round(totalTon))} <span className="text-xs font-normal text-purple-400">{t.tons}</span>
              </div>
              <span className="text-[10px] text-slate-400 truncate block">
                ${avgPricePerKg}/kg {language === "es" ? "promedio" : "médio"}
              </span>
            </div>
          </div>

          {/* Card 4: Valor Total Exportado (FOB USD & R$ Moeda Nacional) */}
          <div className="rounded-xl p-4 flex items-center gap-3.5 transition-all hover:scale-[1.02]" style={{background:'var(--bg-card-alt)', border:'1px solid rgba(6,182,212,0.25)'}}>
            <div className="p-2.5 rounded-xl bg-cyan-500/10 border border-cyan-500/20 text-cyan-400 shrink-0">
              <DollarSign className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <span className="text-[10px] font-mono uppercase font-bold truncate block" style={{color:'var(--text-secondary)'}}>
                {t.totalValueFob}
              </span>
              <div className="text-xl font-black text-cyan-300 font-mono truncate" title={`FOB USD: $${totalFobUsd.toLocaleString('en-US', { minimumFractionDigits: 2 })} | Total R$: R$ ${totalFobBrl.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}`}>
                {formatUsdDisplay(totalFobUsd)}
              </div>
              <span className="text-[10px] text-cyan-400/90 truncate block font-mono" title={`Equivalente BRL: R$ ${totalFobBrl.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}`}>
                ~ {formatBrlDisplay(totalFobBrl)}
              </span>
            </div>
          </div>

          {/* Card 5: Despesas Total (R$ - Frete Local, Frete Internacional, Taxas Locais, Estadias) */}
          <div 
            className="rounded-xl p-4 flex items-center gap-3.5 transition-all hover:scale-[1.02] cursor-help group" 
            style={{background:'var(--bg-card-alt)', border:'1px solid rgba(244,63,94,0.25)'}} 
            title={`💰 Detalhamento Total de Despesas:\n• Frete Internacional: R$ ${freteIntBrl.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}\n• Frete Local / Rodov: R$ ${freteLocBrl.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}\n• Taxas Portuárias / Locais: R$ ${taxasBrl.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}\n• Estadias & Detention: R$ ${estadiasBrl.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}`}
          >
            <div className="p-2.5 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-400 shrink-0">
              <Receipt className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <span className="text-[10px] font-mono uppercase font-bold truncate block" style={{color:'var(--text-secondary)'}}>
                {t.totalExpenses}
              </span>
              <div className="text-xl font-black text-rose-300 font-mono truncate" title={`R$ ${totalDespesasBrl.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}`}>
                {formatBrlDisplay(totalDespesasBrl)}
              </div>
              <span className="text-[10px] text-slate-400 truncate block">
                {language === "es" ? "Fletes, tasas y estadías" : "Fretes, taxas e estadias"}
              </span>
            </div>
          </div>

          {/* Card 6: Conformidade Operacional / Ocorrências */}
          <div className="rounded-xl p-4 flex items-center gap-3.5 transition-all hover:scale-[1.02]" style={{background:'var(--bg-card-alt)', border:'1px solid rgba(245,158,11,0.2)'}}>
            <div className="p-2.5 rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-400 shrink-0">
              <AlertTriangle className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <span className="text-[10px] font-mono uppercase font-bold truncate block" style={{color:'var(--text-secondary)'}}>
                {t.activeIncidents}
              </span>
              <div className="text-xl font-black text-amber-300 font-mono">{ocorrenciasCount}</div>
              <span className="text-[10px] text-slate-400 truncate block">
                {language === "es" ? "Canal RFB / desvíos" : "Canal RFB / desvios"}
              </span>
            </div>
          </div>

        </div>

        {/* Barra de Distribuição Modal Compacta */}
        <div className="pt-2 flex flex-wrap items-center justify-between gap-4 text-xs font-mono" style={{borderTop:'1px solid var(--border-subtle)'}}>
          <div className="flex items-center gap-6 flex-wrap text-slate-300">
            <span className="flex items-center gap-2">
              <Ship className="w-4 h-4 text-blue-400" />
              <span>{t.maritime}: <strong>{maritimoCount}</strong> ({((maritimoCount/total)*100).toFixed(0)}%)</span>
            </span>
            <span className="flex items-center gap-2">
              <Truck className="w-4 h-4 text-emerald-400" />
              <span>{t.road}: <strong>{rodoviarioCount}</strong> ({((rodoviarioCount/total)*100).toFixed(0)}%)</span>
            </span>
            {aereoCount > 0 && (
              <span className="flex items-center gap-2">
                <Plane className="w-4 h-4 text-amber-400" />
                <span>{t.air}: <strong>{aereoCount}</strong> ({((aereoCount/total)*100).toFixed(0)}%)</span>
              </span>
            )}
          </div>

          <div className="text-[11px] text-slate-400">
            {language === "es" ? "Actualizado automáticamente vía BigQuery" : "Atualizado automaticamente via BigQuery"}
          </div>
        </div>

      </div>
    </div>
  );
}
