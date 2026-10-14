import React, { useState } from "react";
import { 
  X, Calendar, Building2, Anchor, Clock, CheckCircle2, AlertTriangle, FileText, 
  Package, Truck, Ship, Plane, MapPin, DollarSign, Scale, ArrowRight, Receipt, Check 
} from "lucide-react";
import type { LactalisProcessItem, DespesaItem } from "../types";
import { formatDatePtBr, formatNumberBr, formatCurrencyUsd } from "../utils";
import { getTranslation, Language } from "../i18n";

interface ProcessDetailModalProps {
  process: LactalisProcessItem | null;
  onClose: () => void;
  language?: Language;
  initialTab?: "geral" | "despesas";
}

export function ProcessDetailModal({ 
  process, 
  onClose, 
  language = "pt",
  initialTab = "geral"
}: ProcessDetailModalProps) {
  if (!process) return null;

  const t = getTranslation(language);
  const [activeTab, setActiveTab] = useState<"geral" | "despesas">(initialTab);

  // Itens de Despesas: usa os da BigQuery vinculados ao processo (sem itens fictícios hardcoded)
  const itensDespesas: DespesaItem[] = process.despesasItens || [];

  // Cálculos dinâmicos e consistentes 1:1 a partir dos itens de despesas
  const sumItensTotal = itensDespesas
    .filter(it => !(it.situacao || "").toLowerCase().includes("cancel"))
    .reduce((acc, it) => acc + (it.valorRs || it.valorLiquido || 0), 0);

  const sumItensPago = itensDespesas
    .filter(it => (it.situacao || "").toLowerCase() === "pago" || (it.situacao || "").toLowerCase().includes("liquid"))
    .reduce((acc, it) => acc + (it.valorLiquido || it.valorRs || 0), 0);

  const sumItensAprovado = itensDespesas
    .filter(it => (it.situacao || "").toLowerCase() === "aprovado" || (it.situacao || "").toLowerCase() === "aprovada")
    .reduce((acc, it) => acc + (it.valorRs || it.valorLiquido || 0), 0);

  const sumItensComissaria = itensDespesas
    .filter(it => (it.responsabilidade || "").toLowerCase().includes("comiss") && !(it.situacao || "").toLowerCase().includes("cancel"))
    .reduce((acc, it) => acc + (it.valorRs || it.valorLiquido || 0), 0);

  const sumItensImportador = itensDespesas
    .filter(it => (it.responsabilidade || "").toLowerCase().includes("import") && !(it.situacao || "").toLowerCase().includes("cancel"))
    .reduce((acc, it) => acc + (it.valorRs || it.valorLiquido || 0), 0);

  const sumItensAdmin = itensDespesas
    .filter(it => (it.responsabilidade || "").toLowerCase().includes("admin") && !(it.situacao || "").toLowerCase().includes("cancel"))
    .reduce((acc, it) => acc + (it.valorRs || it.valorLiquido || 0), 0);

  // Totais das Despesas: prioriza a soma dos itens se houver itens ou o acumulado do processo
  const totalDespesas = itensDespesas.length > 0 
    ? sumItensTotal 
    : (process.despesasOperacionaisBrl || 0);

  const pagasDespesas = itensDespesas.length > 0 
    ? sumItensPago 
    : (process.despesasPagasBrl ?? 0);

  const aprovadasDespesas = itensDespesas.length > 0 
    ? sumItensAprovado 
    : (process.despesasAprovadasBrl ?? 0);

  const pendenteDespesas = Math.max(0, totalDespesas - pagasDespesas);

  const comissariaDespesas = itensDespesas.length > 0 
    ? sumItensComissaria 
    : (process.despesasComissariaBrl ?? pagasDespesas);

  const importadorDespesas = itensDespesas.length > 0 
    ? sumItensImportador 
    : (process.despesasImportadorBrl ?? 0);

  const administrativoDespesas = itensDespesas.length > 0 
    ? sumItensAdmin 
    : (process.despesasAdministrativoBrl ?? 0);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 backdrop-blur-md animate-fadeIn" style={{background:'rgba(8,14,26,0.85)'}}>
      <div className="rounded-2xl max-w-5xl w-full max-h-[92vh] overflow-y-auto shadow-2xl space-y-5 p-6 relative" style={{background:'var(--bg-header)', border:'1px solid var(--border-base)', color:'var(--text-primary)'}}>
        
        {/* Glow de fundo */}
        <div className="absolute top-0 right-0 w-80 h-80 bg-blue-600/10 rounded-full blur-3xl pointer-events-none" />

        {/* Header da Ficha do Processo */}
        <div className="flex items-start justify-between pb-4 relative z-10" style={{borderBottom:'1px solid var(--border-base)'}}>
          <div className="space-y-1">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-[10px] font-mono font-bold uppercase tracking-widest text-blue-400 bg-blue-950 px-2.5 py-0.5 rounded border border-blue-800/50 flex items-center gap-1">
                <FileText className="w-3 h-3 text-blue-400" /> 
                {language === "es" ? "Embarque Exportación Lactalis" : "Embarque Exportação Lactalis"}
              </span>
              <span className={`text-[10px] font-mono font-bold uppercase tracking-widest px-2.5 py-0.5 rounded border flex items-center gap-1 ${
                process.modal === 'Marítimo' ? 'bg-cyan-950 text-cyan-300 border-cyan-800/50' :
                process.modal === 'Rodoviário' ? 'bg-amber-950 text-amber-300 border-amber-800/50' :
                'bg-indigo-950 text-indigo-300 border-indigo-800/50'
              }`}>
                {process.modal === 'Marítimo' ? <Ship className="w-3 h-3" /> : process.modal === 'Rodoviário' ? <Truck className="w-3 h-3" /> : <Plane className="w-3 h-3" />}
                {process.modal === 'Marítimo' ? t.maritime : process.modal === 'Rodoviário' ? t.road : t.air}
              </span>
              <span className={`text-[10px] font-mono font-bold uppercase tracking-widest px-2.5 py-0.5 rounded border flex items-center gap-1 ${
                process.otdStatus === 'No Prazo' ? 'bg-emerald-950 text-emerald-300 border-emerald-800/50' :
                process.otdStatus === 'Atrasado' ? 'bg-rose-950 text-rose-300 border-rose-800/50' :
                'bg-blue-950 text-blue-300 border-blue-800/50'
              }`}>
                <Clock className="w-3 h-3" /> OTD: {process.otdStatus === 'No Prazo' ? t.onTime : process.otdStatus === 'Atrasado' ? t.delayed : t.inTransit}
              </span>
              {process.isDlv && (
                <span className="text-[10px] font-mono font-bold uppercase tracking-widest px-2.5 py-0.5 rounded border bg-purple-950 text-purple-300 border-purple-800/60">
                  DLV Ficta
                </span>
              )}
            </div>

            <h2 className="text-2xl font-black text-white font-mono flex items-center gap-3 pt-1">
              {process.referenciaLace}
              <span className="text-sm font-normal text-slate-400 font-sans">({process.poCliente})</span>
            </h2>
            <p className="text-xs text-slate-400 font-mono">
              {language === "es" ? "Planta:" : "Planta:"} <strong className="text-white">{process.planta}</strong> ({process.plantaCnpj})
            </p>
          </div>

          <button
            onClick={onClose}
            className="p-2 rounded-xl bg-slate-800/80 text-slate-400 hover:text-white hover:bg-slate-700 transition-colors"
            title={t.closeModal}
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* NAVEGAÇÃO DE SUB-ABAS DENTRO DO MODAL */}
        <div className="flex items-center gap-2 border-b pb-2 text-xs font-mono" style={{borderColor:'var(--border-subtle)'}}>
          <button
            onClick={() => setActiveTab("geral")}
            className={`px-4 py-2 rounded-xl font-bold flex items-center gap-2 transition-all ${
              activeTab === "geral" 
                ? "bg-blue-600 text-white shadow-lg shadow-blue-600/30 ring-1 ring-blue-400" 
                : "bg-slate-900/80 text-slate-300 hover:text-white border border-slate-700/60"
            }`}
          >
            <FileText className="w-4 h-4 text-cyan-300" />
            <span>{language === "es" ? "Visión General y Lead Time" : "Visão Geral & Lead Time"}</span>
          </button>

          <button
            onClick={() => setActiveTab("despesas")}
            className={`px-4 py-2 rounded-xl font-bold flex items-center gap-2 transition-all ${
              activeTab === "despesas" 
                ? "bg-rose-600 text-white shadow-lg shadow-rose-600/30 ring-1 ring-rose-400" 
                : "bg-slate-900/80 text-slate-300 hover:text-white border border-slate-700/60"
            }`}
          >
            <Receipt className="w-4 h-4 text-rose-300" />
            <span>{language === "es" ? "Aba Despesas do Processo" : "Aba Despesas do Processo"}</span>
            <span className="px-2 py-0.5 rounded-full text-[10px] font-mono font-bold bg-rose-950 text-rose-300 border border-rose-800">
              R$ {formatNumberBr(totalDespesas, 0)}
            </span>
          </button>
        </div>

        {/* ======================================================== */}
        {/* SUB-ABA 1: VISÃO GERAL, CARGA & TIMELINE LEAD TIME       */}
        {/* ======================================================== */}
        {activeTab === "geral" && (
          <div className="space-y-5 animate-fadeIn">
            {/* Resumo Comercial & Carga */}
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4 relative z-10">
              <div className="bg-slate-950/80 p-4 rounded-xl border border-slate-800 space-y-1">
                <span className="text-[10px] uppercase font-mono text-slate-400 font-bold flex items-center gap-1.5">
                  <Building2 className="w-3.5 h-3.5 text-blue-400" /> {language === "es" ? "Cliente / Importador" : "Cliente / Importador"}
                </span>
                <p className="text-sm font-bold text-white truncate" title={process.cliente}>{process.cliente}</p>
                <p className="text-xs text-blue-300 font-semibold">{process.paisDestino}</p>
              </div>

              <div className="bg-slate-950/80 p-4 rounded-xl border border-slate-800 space-y-1">
                <span className="text-[10px] uppercase font-mono text-slate-400 font-bold flex items-center gap-1.5">
                  <Package className="w-3.5 h-3.5 text-amber-400" /> {language === "es" ? "Producto / SKU" : "Produto / SKU"}
                </span>
                <p className="text-xs font-bold text-white truncate" title={process.produto}>{process.produto}</p>
                <p className="text-[11px] text-amber-300/80 font-mono font-bold">SKU: {process.sku}</p>
              </div>

              <div className="bg-slate-950/80 p-4 rounded-xl border border-slate-800 space-y-1">
                <span className="text-[10px] uppercase font-mono text-slate-400 font-bold flex items-center gap-1.5">
                  <Scale className="w-3.5 h-3.5 text-emerald-400" /> {language === "es" ? "Peso Neto" : "Peso Líquido"}
                </span>
                <p className="text-sm font-black text-emerald-400 font-mono">{formatNumberBr(process.pesoLiquidoTon, 2)} t</p>
                <p className="text-[11px] text-slate-400 font-mono">{formatNumberBr(process.pesoLiquidoKg, 0)} kg</p>
              </div>

              <div className="bg-slate-950/80 p-4 rounded-xl border border-slate-800 space-y-1">
                <span className="text-[10px] uppercase font-mono text-slate-400 font-bold flex items-center gap-1.5">
                  <DollarSign className="w-3.5 h-3.5 text-purple-400" /> {language === "es" ? "Valor FOB Total" : "Valor FOB Total"}
                </span>
                <p className="text-sm font-black text-purple-300 font-mono">{formatCurrencyUsd(process.valorFobUsd)}</p>
                <p className="text-[11px] text-slate-400 font-mono">
                  {process.valorFobBrl ? `R$ ${formatNumberBr(process.valorFobBrl, 2)}` : `R$ ${formatNumberBr(process.valorFobUsd * 5.366, 2)}`}
                </p>
              </div>
            </div>

            {/* DETALHAMENTO FINANCEIRO, PREÇO/KG E DESPESAS OPERACIONAIS */}
            <div className="bg-slate-950/90 p-4 rounded-xl border border-blue-900/40 relative z-10 space-y-3">
              <div className="flex items-center justify-between border-b border-slate-800 pb-2">
                <h3 className="text-xs font-mono font-bold uppercase tracking-wider text-blue-300 flex items-center gap-2">
                  <DollarSign className="w-4 h-4 text-emerald-400" />
                  {language === "es" ? "Costos y Desglose de Gastos Operacionales" : "Custos & Detalhamento de Despesas Operacionais"}
                </h3>
                <button 
                  onClick={() => setActiveTab("despesas")}
                  className="text-[11px] font-mono font-bold text-rose-300 hover:text-white flex items-center gap-1 transition-colors"
                >
                  <span>Ver todas as despesas FComex</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3">
                {/* Preço Médio por KG */}
                <div className="bg-slate-900/80 p-3 rounded-lg border border-slate-800">
                  <span className="text-[10px] text-slate-400 font-mono uppercase block">{language === "es" ? "Precio / kg (FOB)" : "Preço / kg (FOB)"}</span>
                  <p className="text-base font-black text-emerald-300 font-mono">
                    {process.pesoLiquidoKg > 0 && process.valorFobUsd > 0
                      ? `${formatCurrencyUsd(process.precoKgUsd || (process.valorFobUsd / process.pesoLiquidoKg))}/kg`
                      : "-"}
                  </p>
                  <span className="text-[10px] text-slate-400 font-mono">
                    {process.pesoLiquidoKg > 0 && process.valorFobUsd > 0
                      ? `R$ ${formatNumberBr((process.valorFobBrl || (process.valorFobUsd * 5.366)) / process.pesoLiquidoKg, 2)}/kg`
                      : ""}
                  </span>
                </div>

                {/* Total Despesas Operacionais */}
                <div className="bg-slate-900/80 p-3 rounded-lg border border-slate-800">
                  <span className="text-[10px] text-slate-400 font-mono uppercase block">{language === "es" ? "Total Gastos Operacionales" : "Total Despesas Operacionais"}</span>
                  <p className="text-base font-black text-rose-300 font-mono">
                    R$ {formatNumberBr(totalDespesas, 2)}
                  </p>
                  <span className="text-[10px] text-slate-400 font-mono">
                    {process.valorFobBrl && totalDespesas > 0
                      ? `${((totalDespesas / process.valorFobBrl) * 100).toFixed(2)}% do FOB`
                      : totalDespesas > 0 ? "Custos adicionais" : "Sem despesas"}
                  </span>
                </div>

                {/* Fretes (Internacional + Local) */}
                <div className="bg-slate-900/80 p-3 rounded-lg border border-slate-800">
                  <span className="text-[10px] text-slate-400 font-mono uppercase block">{language === "es" ? "Fletes (Int. + Local)" : "Fretes (Int. + Local)"}</span>
                  <p className="text-sm font-bold text-cyan-300 font-mono">
                    R$ {formatNumberBr((process.freteInternacionalBrl || 0) + (process.freteLocalBrl || 0), 2)}
                  </p>
                  <div className="text-[10px] text-slate-400 font-mono flex items-center gap-2">
                    <span>Int: R$ {formatNumberBr(process.freteInternacionalBrl || 0, 0)}</span>
                    <span>•</span>
                    <span>Loc: R$ {formatNumberBr(process.freteLocalBrl || 0, 0)}</span>
                  </div>
                </div>

                {/* Taxas Locais & Estadias */}
                <div className="bg-slate-900/80 p-3 rounded-lg border border-slate-800">
                  <span className="text-[10px] text-slate-400 font-mono uppercase block">{language === "es" ? "Tasas Portuarias / Estadías" : "Taxas Locais & Estadias"}</span>
                  <p className="text-sm font-bold text-rose-300 font-mono">
                    R$ {formatNumberBr((process.taxasLocaisBrl || 0) + (process.estadiasDetentionBrl || 0), 2)}
                  </p>
                  <div className="text-[10px] text-slate-400 font-mono flex items-center gap-2">
                    <span>Taxas: R$ {formatNumberBr(process.taxasLocaisBrl || 0, 0)}</span>
                    <span>•</span>
                    <span className={process.estadiasDetentionBrl ? "text-rose-400 font-bold" : ""}>
                      Est: R$ {formatNumberBr(process.estadiasDetentionBrl || 0, 0)}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* TIMELINE DE LEAD TIME E MARCOS OPERACIONAIS */}
            <div className="space-y-3 relative z-10">
              <h3 className="text-xs font-mono font-bold uppercase tracking-wider text-slate-400 flex items-center gap-2">
                <Clock className="w-4 h-4 text-blue-400" /> 
                {language === "es" ? "Flujo Operativo e Hitos de Lead Time (SLA)" : "Fluxo Operacional & Marcos de Lead Time (SLA)"}
              </h3>

              <div className="grid grid-cols-1 md:grid-cols-5 gap-2 relative">
                {/* Marco 1: Emissão NF (EX0050) */}
                <div className="bg-slate-950/90 p-3 rounded-xl border border-slate-800 space-y-1">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-mono text-slate-500 font-bold">1. {language === "es" ? "Emisión Factura (EX0050)" : "Emissão NF (EX0050)"}</span>
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                  </div>
                  <p className="text-xs font-mono font-bold text-white">{formatDatePtBr(process.dataEmissaoNf)}</p>
                  <span className="text-[10px] text-slate-400">{language === "es" ? "Recepción Factura Planta" : "Recebimento NF Planta"}</span>
                </div>

                {/* Marco 2: Previsão de Carregamento (EX0001) */}
                <div className="bg-slate-950/90 p-3 rounded-xl border border-slate-800 space-y-1">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-mono text-slate-500 font-bold">2. {language === "es" ? "Carga (EX0001)" : "Carregamento (EX0001)"}</span>
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                  </div>
                  <p className="text-xs font-mono font-bold text-white">{formatDatePtBr(process.dataCarregamentoPrev || process.dataCarregamentoReal)}</p>
                  <span className="text-[10px] text-slate-400">{language === "es" ? "Recolección / Fábrica" : "Coleta / Fábrica"}</span>
                </div>

                {/* Marco 3: Desembaraço (EX0010) */}
                <div className="bg-slate-950/90 p-3 rounded-xl border border-slate-800 space-y-1">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-mono text-slate-500 font-bold">3. {language === "es" ? "Despacho Aduanero" : "Desembaraço (EX0010)"}</span>
                    {process.dataDesembaraco ? (
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                    ) : (
                      <Clock className="w-3.5 h-3.5 text-amber-400" />
                    )}
                  </div>
                  <p className="text-xs font-mono font-bold text-white">{formatDatePtBr(process.dataDesembaraco || process.dataCutOff)}</p>
                  <span className="text-[10px] text-emerald-400 font-semibold">
                    {process.dataDesembaraco ? (language === "es" ? "Parametrizado / DU-E" : "Parametrizado / DU-E") : (language === "es" ? "En Despacho" : "Em Desembaraço")}
                  </span>
                </div>

                {/* Marco 4: ETD - Previsão de Embarque */}
                <div className="bg-slate-950/90 p-3 rounded-xl border border-slate-800 space-y-1">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-mono text-slate-500 font-bold">4. ETD ({language === "es" ? "Salida" : "Embarque"})</span>
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                  </div>
                  <p className="text-xs font-mono font-bold text-white">{formatDatePtBr(process.dataEtd)}</p>
                  <span className="text-[10px] text-slate-400 truncate" title={process.portoOrigem}>{process.portoOrigem || "Partida Internacional"}</span>
                </div>

                {/* Marco 5: ETA - Previsão de Chegada & Entrega */}
                <div className={`p-3 rounded-xl border space-y-1 ${
                  process.otdStatus === 'No Prazo' ? 'bg-slate-950/90 border-slate-800' : 'bg-rose-950/30 border-rose-800/40'
                }`}>
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-mono text-slate-500 font-bold">5. ETA ({language === "es" ? "Llegada" : "Chegada"})</span>
                    {process.otdStatus === 'No Prazo' ? (
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                    ) : (
                      <AlertTriangle className="w-3.5 h-3.5 text-rose-400" />
                    )}
                  </div>
                  <p className="text-xs font-mono font-bold text-white">{formatDatePtBr(process.dataEtaPrev || process.dataEtaReal)}</p>
                  <span className={`text-[10px] font-semibold ${process.otdStatus === 'No Prazo' ? 'text-emerald-400' : 'text-rose-400'}`}>
                    SLA: {formatDatePtBr(process.dataSolicitacaoCliente)}
                  </span>
                </div>
              </div>
            </div>

            {/* DOCUMENTAÇÃO (BL / AWB / CRT), SISCOMEX / DU-E & OCORRÊNCIAS */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 relative z-10">
              {/* Card Documentação & Siscomex DU-E */}
              <div className="bg-slate-950/80 p-4 rounded-xl border border-slate-800 space-y-3">
                <div className="flex items-center justify-between">
                  <h4 className="text-xs font-mono font-bold uppercase tracking-wider text-slate-300 flex items-center gap-2">
                    <FileText className="w-4 h-4 text-cyan-400" /> 
                    {language === "es" ? `Despacho Siscomex y Documento (${process.tipoDocumento})` : `Despacho Siscomex & Documento (${process.tipoDocumento})`}
                  </h4>
                  {process.canalRfb && (
                    <span className={`px-2 py-0.5 rounded text-[10px] font-mono font-bold border ${
                      process.canalRfb.toUpperCase() === 'VERDE' ? 'bg-emerald-950 text-emerald-300 border-emerald-800' :
                      process.canalRfb.toUpperCase() === 'LARANJA' ? 'bg-amber-950 text-amber-300 border-amber-800' :
                      'bg-rose-950 text-rose-300 border-rose-800'
                    }`}>
                      {language === "es" ? "Canal" : "Canal"} {process.canalRfb}
                    </span>
                  )}
                </div>
                
                <div className="grid grid-cols-2 gap-3 text-xs font-mono">
                  <div>
                    <span className="text-slate-500 text-[10px] block">{language === "es" ? "Número DU-E:" : "Número DU-E:"}</span>
                    <p className="font-bold text-cyan-300 select-all">{process.dueNumero || (language === "es" ? "Pendiente" : "Pendente")}</p>
                  </div>
                  <div>
                    <span className="text-slate-500 text-[10px] block">{language === "es" ? "Situación DU-E:" : "Situação DU-E:"}</span>
                    <p className="font-bold text-white">{process.dueSituacao || process.docStatus}</p>
                  </div>
                  <div>
                    <span className="text-slate-500 text-[10px] block">{language === "es" ? "Fecha Registro DU-E:" : "Data Registro DU-E:"}</span>
                    <p className="font-bold text-slate-200">{formatDatePtBr(process.dataDueRegistro || process.dataEmissaoDoc)}</p>
                  </div>
                  <div>
                    <span className="text-slate-500 text-[10px] block">{language === "es" ? "Despacho (EX0010):" : "Desembaraço (EX0010):"}</span>
                    <p className="font-bold text-emerald-300">{formatDatePtBr(process.dataDesembaraco) || (language === "es" ? "Pendiente" : "Pendente")}</p>
                  </div>
                  <div>
                    <span className="text-slate-500 text-[10px] block">{language === "es" ? "Estado Documental:" : "Status Documental:"}</span>
                    <span className={`inline-block mt-0.5 px-2 py-0.5 rounded text-[10px] font-bold ${
                      process.docStatus === 'Enviado ao Cliente' || process.docStatus === 'Emitido' 
                        ? 'bg-emerald-950 text-emerald-300 border border-emerald-800'
                        : 'bg-amber-950 text-amber-300 border border-amber-800'
                    }`}>
                      {process.docStatus}
                    </span>
                  </div>
                  <div>
                    <span className="text-slate-500 text-[10px] block">{language === "es" ? "Aging de Pendencia:" : "Aging de Pendência:"}</span>
                    <p className={`font-bold ${process.docAgingDias > 7 ? 'text-rose-400' : process.docAgingDias > 0 ? 'text-amber-400' : 'text-emerald-400'}`}>
                      {process.docAgingDias === 0 
                        ? (language === "es" ? "Regularizado (0d)" : "Regularizado (0d)") 
                        : (language === "es" ? `${process.docAgingDias} días pendiente` : `${process.docAgingDias} dias pendente`)}
                    </p>
                  </div>
                </div>

                {process.chaveNfe && (
                  <div className="pt-2 border-t border-slate-800 text-[11px] font-mono">
                    <span className="text-slate-500 text-[10px] block">{language === "es" ? "Clave NF-e (Factura):" : "Chave NF-e:"}</span>
                    <span className="text-slate-300 text-[10px] break-all select-all">{process.chaveNfe}</span>
                  </div>
                )}
              </div>

              {/* Card Ocorrências & Parametrização */}
              <div className={`p-4 rounded-xl border space-y-3 ${
                process.temOcorrencia 
                  ? 'bg-rose-950/20 border-rose-800/40' 
                  : 'bg-slate-950/80 border-slate-800'
              }`}>
                <h4 className="text-xs font-mono font-bold uppercase tracking-wider text-slate-300 flex items-center gap-2">
                  <AlertTriangle className={`w-4 h-4 ${process.temOcorrencia ? 'text-amber-400' : 'text-emerald-400'}`} /> 
                  {language === "es" ? "Estado de Incidencias y Aduana" : "Status de Ocorrências & Parametrização Aduaneira"}
                </h4>

                {process.temOcorrencia ? (
                  <div className="space-y-2 text-xs">
                    <div>
                      <span className="text-[10px] font-mono text-rose-300 uppercase font-bold">{language === "es" ? "Categoría:" : "Categoria:"}</span>
                      <p className="font-bold text-white">{process.categoriaOcorrencia}</p>
                    </div>
                    <div>
                      <span className="text-[10px] font-mono text-slate-400 uppercase font-bold">{language === "es" ? "Motivo Informado:" : "Motivo Apontado:"}</span>
                      <p className="text-slate-200">{process.motivoOcorrencia}</p>
                    </div>
                    {process.descricaoOcorrencia && (
                      <div className="bg-slate-900/90 p-2.5 rounded-lg border border-slate-800 text-[11px] text-slate-300">
                        {process.descricaoOcorrencia}
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="flex items-center gap-2 py-4 text-emerald-400 text-xs font-mono">
                    <CheckCircle2 className="w-5 h-5" />
                    <span>{language === "es" ? "Ninguna avería o incidencia registrada en este embarque." : "Nenhuma avaria ou ocorrência registrada neste embarque."}</span>
                  </div>
                )}

                <div className="pt-2 border-t border-slate-800/80 grid grid-cols-2 gap-2 text-[11px] font-mono text-slate-400">
                  <div>
                    <span className="text-slate-500 text-[10px] block">{language === "es" ? "Unidad Operativa:" : "Unidade Operacional:"}</span>
                    <span className="text-slate-200">{process.portoOrigem || "Pibernat"}</span>
                  </div>
                  <div>
                    <span className="text-slate-500 text-[10px] block">{language === "es" ? "Responsable Logístico:" : "Analista Responsável:"}</span>
                    <span className="text-slate-200">{process.armadorTransportador || "Equipe Lactalis"}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ======================================================== */}
        {/* SUB-ABA 2: ABA DESPESAS DO PROCESSO (LAYOUT FCOMEX REAL) */}
        {/* ======================================================== */}
        {activeTab === "despesas" && (
          <div className="space-y-5 animate-fadeIn">
            {/* Bloco Superior: Cards Coloridos de Totais de Despesas (exatamente como no FComex) */}
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
              {/* 1. Despesas Totais */}
              <div className="bg-slate-950 p-3 rounded-xl border border-slate-800 relative overflow-hidden">
                <span className="text-[10px] font-mono uppercase font-bold text-slate-400 block truncate">
                  Despesas Totais
                </span>
                <div className="text-base font-black text-rose-400 font-mono mt-1">
                  R$ {formatNumberBr(totalDespesas, 2)}
                </div>
                <div className="absolute bottom-0 left-0 right-0 h-1 bg-rose-500" />
              </div>

              {/* 2. Despesas Aprovadas */}
              <div className="bg-slate-950 p-3 rounded-xl border border-slate-800 relative overflow-hidden">
                <span className="text-[10px] font-mono uppercase font-bold text-slate-400 block truncate">
                  Despesas Aprovadas
                </span>
                <div className="text-base font-black text-purple-400 font-mono mt-1">
                  R$ {formatNumberBr(aprovadasDespesas, 2)}
                </div>
                <div className="absolute bottom-0 left-0 right-0 h-1 bg-purple-500" />
              </div>

              {/* 3. Despesas Pagas */}
              <div className="bg-slate-950 p-3 rounded-xl border border-slate-800 relative overflow-hidden">
                <span className="text-[10px] font-mono uppercase font-bold text-slate-400 block truncate">
                  Despesas Pagas
                </span>
                <div className="text-base font-black text-emerald-400 font-mono mt-1">
                  R$ {formatNumberBr(pagasDespesas, 2)}
                </div>
                <div className="absolute bottom-0 left-0 right-0 h-1 bg-emerald-500" />
              </div>

              {/* 4. Despesas Pagas Comissária */}
              <div className="bg-slate-950 p-3 rounded-xl border border-slate-800 relative overflow-hidden">
                <span className="text-[10px] font-mono uppercase font-bold text-slate-400 block truncate">
                  Despesas Pagas Comissária
                </span>
                <div className="text-base font-black text-teal-400 font-mono mt-1">
                  R$ {formatNumberBr(comissariaDespesas, 2)}
                </div>
                <div className="absolute bottom-0 left-0 right-0 h-1 bg-teal-500" />
              </div>

              {/* 5. Despesas Pagas Importador */}
              <div className="bg-slate-950 p-3 rounded-xl border border-slate-800 relative overflow-hidden">
                <span className="text-[10px] font-mono uppercase font-bold text-slate-400 block truncate">
                  Despesas Pagas Importador
                </span>
                <div className="text-base font-black text-cyan-400 font-mono mt-1">
                  R$ {formatNumberBr(importadorDespesas, 2)}
                </div>
                <div className="absolute bottom-0 left-0 right-0 h-1 bg-cyan-500" />
              </div>

              {/* 6. Despesas Pagas Administrativo */}
              <div className="bg-slate-950 p-3 rounded-xl border border-slate-800 relative overflow-hidden">
                <span className="text-[10px] font-mono uppercase font-bold text-slate-400 block truncate">
                  Despesas Pagas Adm.
                </span>
                <div className="text-base font-black text-emerald-300 font-mono mt-1">
                  R$ {formatNumberBr(administrativoDespesas, 2)}
                </div>
                <div className="absolute bottom-0 left-0 right-0 h-1 bg-emerald-400" />
              </div>
            </div>

            {/* Listagem de Despesas do Processo */}
            <div className="rounded-xl border border-slate-800 bg-slate-950/80 overflow-hidden shadow-xl">
              <div className="p-3.5 border-b border-slate-800 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Receipt className="w-4 h-4 text-rose-400" />
                  <h3 className="text-xs font-mono font-bold uppercase tracking-wider text-slate-200">
                    Listagem de Despesas ({itensDespesas.length} itens)
                  </h3>
                </div>
                <div className="text-[11px] font-mono text-slate-400">
                  Total Liquidado: <strong className="text-emerald-400">R$ {formatNumberBr(pagasDespesas, 2)}</strong>
                </div>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs font-mono whitespace-nowrap">
                  <thead>
                    <tr className="border-b border-slate-800 bg-slate-900/90 text-slate-400 text-[10px] uppercase font-bold tracking-wider">
                      <th className="py-2.5 px-3">Código</th>
                      <th className="py-2.5 px-3">Data Cadastro</th>
                      <th className="py-2.5 px-3">Despesa</th>
                      <th className="py-2.5 px-3">Data Vencimento</th>
                      <th className="py-2.5 px-3">Fornecedor</th>
                      <th className="py-2.5 px-3">Conta Fornecedor</th>
                      <th className="py-2.5 px-3">Responsabilidade</th>
                      <th className="py-2.5 px-3">Forma Pgto</th>
                      <th className="py-2.5 px-3 text-right">Valor R$</th>
                      <th className="py-2.5 px-3 text-right">Valor Líquido</th>
                      <th className="py-2.5 px-3">Data Pgto</th>
                      <th className="py-2.5 px-3">Situação</th>
                      <th className="py-2.5 px-3">Aprovação</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/80">
                    {itensDespesas.length === 0 ? (
                      <tr>
                        <td colSpan={13} className="py-8 text-center text-slate-400 font-sans">
                          {language === "es"
                            ? "No hay gastos operacionales registrados para este proceso en FComex."
                            : "Nenhuma despesa operacional registrada para este processo no FComex."}
                        </td>
                      </tr>
                    ) : (
                      itensDespesas.map((item, index) => (
                        <tr key={item.id || index} className="hover:bg-slate-900/60 transition-colors">
                          <td className="py-2.5 px-3 font-bold text-slate-300">{item.codigo || item.id}</td>
                          <td className="py-2.5 px-3 text-slate-400 text-[11px]">{item.dataCadastro || "-"}</td>
                          <td className="py-2.5 px-3 font-semibold text-white max-w-xs truncate" title={item.despesa}>
                            {item.despesa}
                          </td>
                          <td className="py-2.5 px-3 text-slate-400 text-[11px]">{item.dataVencimento || "-"}</td>
                          <td className="py-2.5 px-3 text-slate-300 text-[11px] max-w-xs truncate" title={item.fornecedor}>
                            {item.fornecedor || "-"}
                          </td>
                          <td className="py-2.5 px-3 text-slate-400 text-[11px] max-w-xs truncate" title={item.contaFornecedor}>
                            {item.contaFornecedor || "-"}
                          </td>
                          <td className="py-2.5 px-3">
                            <span className={`px-2 py-0.5 rounded text-[10px] font-bold border ${
                              item.responsabilidade === "Comissária" ? "bg-teal-950 text-teal-300 border-teal-800" :
                              item.responsabilidade === "Importador" ? "bg-cyan-950 text-cyan-300 border-cyan-800" :
                              "bg-purple-950 text-purple-300 border-purple-800"
                            }`}>
                              {item.responsabilidade || "Comissária"}
                            </span>
                          </td>
                          <td className="py-2.5 px-3 text-slate-400 text-[11px]">{item.formaPagamento || "Boleto Bancário"}</td>
                          <td className="py-2.5 px-3 text-right font-bold text-slate-200">
                            {formatNumberBr(item.valorRs || 0, 2)}
                          </td>
                          <td className="py-2.5 px-3 text-right font-black text-emerald-400">
                            {formatNumberBr(item.valorLiquido || item.valorRs || 0, 2)}
                          </td>
                          <td className="py-2.5 px-3 text-slate-400 text-[11px]">{item.dataPagamento || "-"}</td>
                          <td className="py-2.5 px-3">
                            <span className={`px-2 py-0.5 rounded text-[10px] font-bold border ${
                              item.situacao === "Pago" ? "bg-emerald-950 text-emerald-300 border-emerald-800" :
                              item.situacao === "Aprovado" ? "bg-purple-950 text-purple-300 border-purple-800" :
                              item.situacao === "Cancelado" ? "bg-slate-900 text-slate-500 border-slate-700" :
                              "bg-amber-950 text-amber-300 border-amber-800"
                            }`}>
                              {item.situacao || "Pendente"}
                            </span>
                          </td>
                          <td className="py-2.5 px-3 text-slate-400 text-[10px]">{item.aprovacao || "-"}</td>
                        </tr>
                      ))
                    )}
                  </tbody>
                  <tfoot className="border-t-2 border-slate-700 bg-slate-900/95 font-bold">
                    <tr>
                      <td colSpan={8} className="py-3 px-3 text-right uppercase tracking-wider text-slate-300">
                        Total das Despesas do Processo:
                      </td>
                      <td className="py-3 px-3 text-right text-sm font-black text-rose-300">
                        R$ {formatNumberBr(totalDespesas, 2)}
                      </td>
                      <td className="py-3 px-3 text-right text-sm font-black text-emerald-400">
                        R$ {formatNumberBr(pagasDespesas, 2)}
                      </td>
                      <td className="py-3 px-3 text-slate-400 text-[10px]">
                        {totalDespesas === 0 ? "Sem despesas" : pendenteDespesas > 0 ? `R$ ${formatNumberBr(pendenteDespesas, 2)} pendente` : "100% quitado"}
                      </td>
                      <td className="py-3 px-3">
                        <span className={`px-2.5 py-1 rounded text-[10px] font-bold border inline-flex items-center gap-1 ${
                          totalDespesas === 0
                            ? "bg-slate-900 text-slate-400 border-slate-700"
                            : pendenteDespesas === 0 
                              ? "bg-emerald-950 text-emerald-300 border-emerald-700" 
                              : "bg-amber-950 text-amber-300 border-amber-700"
                        }`}>
                          <span className={`w-1.5 h-1.5 rounded-full ${
                            totalDespesas === 0 
                              ? "bg-slate-500" 
                              : pendenteDespesas === 0 
                                ? "bg-emerald-400" 
                                : "bg-amber-400"
                          }`} />
                          {totalDespesas === 0 ? "SEM DESPESAS" : pendenteDespesas === 0 ? "PAGO" : "NÃO PAGO / PENDENTE"}
                        </span>
                      </td>
                      <td className="py-3 px-3 text-slate-500 text-[10px]">-</td>
                    </tr>
                  </tfoot>
                </table>
              </div>
            </div>
          </div>
        )}

      </div>
    </div>
  );
}
