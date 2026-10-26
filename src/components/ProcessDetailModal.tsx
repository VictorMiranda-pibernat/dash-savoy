import React, { useState } from "react";
import { 
  X, Calendar, Building2, Anchor, Clock, CheckCircle2, AlertTriangle, FileText, 
  Package, Truck, Ship, Plane, MapPin, Scale, ArrowRight, ShieldCheck, Check,
  ExternalLink, Layers, ClipboardList, MessageSquare
} from "lucide-react";
import type { PmiProcessItem } from "../types";
import { formatDatePtBr } from "../utils";
import { getTranslation, Language } from "../i18n";

interface ProcessDetailModalProps {
  process: PmiProcessItem | null;
  onClose: () => void;
  language?: Language;
}

export function ProcessDetailModal({ 
  process, 
  onClose, 
  language = "pt"
}: ProcessDetailModalProps) {
  if (!process) return null;

  const t = getTranslation(language);

  // Status Styling
  const getStatusColor = (status: string) => {
    switch (status) {
      case "Concluído (Saída Recinto)":
        return "bg-emerald-950 text-emerald-300 border-emerald-800/60";
      case "Liberado / Desembaraçado":
        return "bg-cyan-950 text-cyan-300 border-cyan-800/60";
      case "Em Análise RFB":
        return "bg-amber-950 text-amber-300 border-amber-800/60";
      case "Aguardando Registro":
        return "bg-blue-950 text-blue-300 border-blue-800/60";
      default:
        return "bg-purple-950 text-purple-300 border-purple-800/60";
    }
  };

  const getCanalBadge = (canal: string) => {
    const c = (canal || "").toUpperCase();
    if (c.includes("VERDE")) {
      return "bg-emerald-500/20 text-emerald-300 border-emerald-500/40";
    }
    if (c.includes("AMARELO") || c.includes("LARANJA")) {
      return "bg-orange-500/20 text-orange-300 border-orange-500/40";
    }
    if (c.includes("VERMELHO")) {
      return "bg-rose-500/20 text-rose-300 border-rose-500/40";
    }
    if (c.includes("CINZA")) {
      return "bg-slate-700/50 text-slate-300 border-slate-600/40";
    }
    return "bg-slate-800/80 text-slate-400 border-slate-700/40";
  };

  const getModalIcon = (via: string) => {
    if (via === "Marítimo") return <Ship className="w-4 h-4 text-cyan-400" />;
    if (via === "Aéreo") return <Plane className="w-4 h-4 text-indigo-400" />;
    return <Truck className="w-4 h-4 text-amber-400" />;
  };

  const milestones = [
    {
      etapa: "1. Embarque Internacional",
      codigo: "IM0013",
      data: process.dataEmbarque,
      descricao: "Partida internacional da mercadoria na origem",
      concluido: Boolean(process.dataEmbarque),
      leadTimeDias: process.leadTimeTransitoDias,
      leadTimeLabel: "Trânsito Internacional"
    },
    {
      etapa: "2. Chegada no Porto/Fronteira",
      codigo: "IM0015",
      data: process.dataChegada,
      descricao: `Chegada e atracação no recinto alfandegado (${process.portoFronteira})`,
      concluido: Boolean(process.dataChegada),
      leadTimeDias: process.leadTimeRegistroDias,
      leadTimeLabel: "Tempo até Registro"
    },
    {
      etapa: "3. Registro no FComex",
      codigo: "IM0024",
      data: process.dataRegistroFcomex,
      descricao: "Abertura e registro do dossiê operacional no sistema FComex",
      concluido: Boolean(process.dataRegistroFcomex),
    },
    {
      etapa: "4. Registro da DI / DUIMP (RFB)",
      codigo: "IM0023",
      data: process.dataRegistroDi,
      descricao: `Transmissão e registro oficial no Siscomex (${process.tipoDocumento} nº ${process.diNumero || 'Em geração'})`,
      concluido: Boolean(process.dataRegistroDi),
      leadTimeDias: process.leadTimeDesembaracoDias,
      leadTimeLabel: "Tempo de Desembaraço"
    },
    {
      etapa: "5. Desembaraço Aduaneiro",
      codigo: "IM0028",
      data: process.dataDesembaraco,
      descricao: `Desembaraço fiscal concedido pela Receita Federal (Canal ${process.canalRfb})`,
      concluido: Boolean(process.dataDesembaraco),
      leadTimeDias: process.leadTimeLiberacaoDias,
      leadTimeLabel: "Tempo até Liberação"
    },
    {
      etapa: "6. Liberação da Mercadoria",
      codigo: "IM0034",
      data: process.dataLiberacaoMercadoria,
      descricao: "Emissão do Termo de Liberação pelos órgãos anuentes (MAPA / ANVISA)",
      concluido: Boolean(process.dataLiberacaoMercadoria),
    },
    {
      etapa: "7. Saída do Recinto Alfandegado",
      codigo: "IM0036",
      data: process.dataSaidaRecinto,
      descricao: "Carregamento autorizado e saída efetiva do terminal alfandegado",
      concluido: Boolean(process.dataSaidaRecinto),
    }
  ];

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
                Processo de Importação PMI Foods
              </span>
              <span className={`text-[10px] font-mono font-bold uppercase tracking-widest px-2.5 py-0.5 rounded border flex items-center gap-1 ${
                process.viaTransporte === 'Marítimo' ? 'bg-cyan-950 text-cyan-300 border-cyan-800/50' :
                process.viaTransporte === 'Rodoviário' ? 'bg-amber-950 text-amber-300 border-amber-800/50' :
                'bg-indigo-950 text-indigo-300 border-indigo-800/50'
              }`}>
                {getModalIcon(process.viaTransporte)}
                {process.viaTransporte}
              </span>
              <span className={`text-[10px] font-mono font-bold uppercase tracking-widest px-2.5 py-0.5 rounded border ${getStatusColor(process.statusGeral)}`}>
                {process.statusGeral}
              </span>
              <span className={`text-[10px] font-mono font-bold uppercase tracking-widest px-2.5 py-0.5 rounded border ${getCanalBadge(process.canalRfb)}`}>
                Canal RFB: {process.canalRfb}
              </span>
            </div>
            
            <h2 className="text-2xl font-black text-white flex items-center gap-3 pt-1">
              <span>{process.numeroProcesso}</span>
              <span className="text-base font-mono text-slate-400 font-normal">
                Ref. PMI: <strong className="text-white">{process.refPmi}</strong>
              </span>
            </h2>
            <p className="text-xs text-slate-400 flex items-center gap-2">
              <MapPin className="w-3.5 h-3.5 text-blue-400" />
              <span>{process.portoFronteira}</span>
              <span>•</span>
              <span className="font-mono text-slate-300">Filial Pibernat: <strong>{process.filial}</strong></span>
              <span>•</span>
              <span className="text-slate-300">Origem: <strong>{process.paisOrigem || 'América do Sul'}</strong></span>
            </p>
          </div>

          <button 
            onClick={onClose}
            className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800/80 transition-all border border-slate-700/60"
            title="Fechar Modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Resumo Rápido em Cards de Indicadores do Processo */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 relative z-10">
          <div className="p-3.5 rounded-xl border bg-slate-900/80 border-slate-800">
            <span className="text-[10px] font-mono uppercase text-slate-400 block mb-1">Mercadoria / Produto</span>
            <span className="text-xs font-bold text-white block truncate" title={process.produto}>{process.produto}</span>
            <span className="text-[10px] text-slate-400 font-mono mt-0.5 block truncate" title={process.fabricante || 'Fabricante Não Informado'}>
              {process.fabricante || 'Fabricante Não Informado'}
            </span>
          </div>

          <div className="p-3.5 rounded-xl border bg-slate-900/80 border-slate-800">
            <span className="text-[10px] font-mono uppercase text-slate-400 block mb-1">Declaração Aduaneira</span>
            <div className="flex items-center gap-1.5">
              <span className="text-xs font-bold font-mono text-white">
                {process.tipoDocumento}: {process.diNumero || "Pendente"}
              </span>
            </div>
            <span className="text-[10px] text-slate-400 font-mono mt-0.5 block">
              Situação: {process.diSituacao || process.canalRfb}
            </span>
          </div>

          <div className="p-3.5 rounded-xl border bg-slate-900/80 border-slate-800">
            <span className="text-[10px] font-mono uppercase text-slate-400 block mb-1">Documento de Transporte</span>
            <span className="text-xs font-bold font-mono text-cyan-300 block truncate" title={process.conhecimento || 'Não Informado'}>
              {process.conhecimento || "Não Informado"}
            </span>
            <span className="text-[10px] text-slate-400 font-mono mt-0.5 block truncate">
              {process.ceMercanteMic ? `CE/MIC: ${process.ceMercanteMic}` : 'Sem manifesto'}
            </span>
          </div>

          <div className="p-3.5 rounded-xl border bg-slate-900/80 border-slate-800">
            <span className="text-[10px] font-mono uppercase text-slate-400 block mb-1">Lead Time Total</span>
            <span className="text-base font-black font-mono text-emerald-400 block">
              {process.leadTimeTotalDias !== undefined ? `${process.leadTimeTotalDias} dias` : 'Em curso'}
            </span>
            <span className="text-[10px] text-slate-400 font-mono mt-0.5 block">
              {process.statusGeral}
            </span>
          </div>
        </div>

        {/* Linha de Licenciamento & Anuência */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 relative z-10">
          <div className="p-3 rounded-xl bg-slate-900/60 border border-slate-800 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <FileText className="w-4 h-4 text-sky-400" />
              <div>
                <span className="text-xs font-bold text-slate-200">Licença de Importação (LI)</span>
                <p className="text-[11px] font-mono text-slate-400">{process.liNumero || "Dispensada / Sem LI vinculada"}</p>
              </div>
            </div>
            {process.liNumero ? (
              <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                Registrada
              </span>
            ) : (
              <span className="px-2 py-0.5 rounded text-[10px] font-mono text-slate-500 bg-slate-800">
                N/A
              </span>
            )}
          </div>

          <div className="p-3 rounded-xl bg-slate-900/60 border border-slate-800 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-indigo-400" />
              <div>
                <span className="text-xs font-bold text-slate-200">Módulo LPCO (MAPA / ANVISA)</span>
                <p className="text-[11px] font-mono text-slate-400">{process.lpcoNumero || "Sem LPCO registrado"}</p>
              </div>
            </div>
            {process.lpcoNumero ? (
              <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">
                Ativo
              </span>
            ) : (
              <span className="px-2 py-0.5 rounded text-[10px] font-mono text-slate-500 bg-slate-800">
                N/A
              </span>
            )}
          </div>
        </div>

        {/* Painel do Follow Operacional (Planilha Follow PMI) */}
        {(process.statusLpco || process.canalInspecao || process.parecerOperacional) && (
          <div className="p-4 rounded-xl border relative z-10 space-y-3 bg-gradient-to-r from-blue-950/40 via-indigo-950/30 to-slate-900/60 border-blue-800/40 shadow-inner">
            <div className="flex items-center justify-between pb-2 border-b border-blue-900/50">
              <div className="flex items-center gap-2">
                <ClipboardList className="w-4 h-4 text-blue-400" />
                <h4 className="text-xs font-bold text-white uppercase tracking-wider">
                  Follow Diário da Operação • Equipe Pibernat & PMI Foods
                </h4>
              </div>
              <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-blue-500/20 text-blue-300 border border-blue-500/30 font-bold">
                Follow Ativo
              </span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
              <div className="p-2.5 rounded-lg bg-slate-900/80 border border-slate-800">
                <span className="text-[10px] font-mono text-slate-400 block uppercase">Exportador / Fabricante</span>
                <span className="font-bold text-white block truncate" title={process.exportador || process.fabricante}>
                  {process.exportador || process.fabricante || "-"}
                </span>
              </div>

              <div className="p-2.5 rounded-lg bg-slate-900/80 border border-slate-800">
                <span className="text-[10px] font-mono text-slate-400 block uppercase">Fronteira / Recinto</span>
                <span className="font-bold text-white block">
                  {process.fronteiraFollow || process.portoFronteira || "-"}
                </span>
              </div>

              <div className="p-2.5 rounded-lg bg-slate-900/80 border border-slate-800">
                <span className="text-[10px] font-mono text-slate-400 block uppercase">Status LPCO (MAPA)</span>
                <span className={`inline-block font-mono font-bold text-[11px] px-2 py-0.5 rounded mt-0.5 border ${
                  process.statusLpco === 'DEFERIDO' ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40' :
                  process.statusLpco === 'INSPEÇÃO FISICA' ? 'bg-amber-500/20 text-amber-300 border-amber-500/40' :
                  process.statusLpco === 'EM EXIGENCIA' ? 'bg-rose-500/20 text-rose-300 border-rose-500/40' :
                  'bg-blue-500/20 text-blue-300 border-blue-500/40'
                }`}>
                  {process.statusLpco || "EM ANÁLISE"}
                </span>
              </div>

              <div className="p-2.5 rounded-lg bg-slate-900/80 border border-slate-800">
                <span className="text-[10px] font-mono text-slate-400 block uppercase">Canal de Inspeção</span>
                <span className={`inline-block font-mono font-bold text-[11px] px-2 py-0.5 rounded mt-0.5 border ${
                  process.canalInspecao === 'COLETA DE AMOSTRA' ? 'bg-cyan-500/20 text-cyan-300 border-cyan-500/40' :
                  process.canalInspecao === 'CONF FISICA' ? 'bg-amber-500/20 text-amber-300 border-amber-500/40' :
                  process.canalInspecao === 'CONF DOCUMENTAL' ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40' :
                  'bg-purple-500/20 text-purple-300 border-purple-500/40'
                }`}>
                  {process.canalInspecao || "EM ANÁLISE"}
                </span>
              </div>
            </div>

            {/* Parecer Operacional / Observação da Operação */}
            {process.parecerOperacional && (
              <div className="p-3 rounded-lg bg-slate-900/90 border border-indigo-900/50 flex items-start gap-2.5">
                <MessageSquare className="w-4 h-4 text-indigo-400 shrink-0 mt-0.5" />
                <div className="text-xs">
                  <span className="font-mono text-[10px] text-indigo-300 uppercase font-bold block mb-0.5">
                    Parecer Operacional / Posição Reportada ao Cliente:
                  </span>
                  <p className="text-white font-medium leading-relaxed">
                    "{process.parecerOperacional}"
                  </p>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Alerta de Ocorrência se houver */}
        {process.temOcorrencia && (
          <div className="p-3.5 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs flex items-center gap-3 relative z-10">
            <AlertTriangle className="w-5 h-5 shrink-0 text-rose-400" />
            <div>
              <strong className="block font-bold">Atenção Aduaneira / Ocorrência Registrada:</strong>
              <span>{process.motivoOcorrencia || "Parametrização não automática pela Receita Federal do Brasil."}</span>
            </div>
          </div>
        )}

        {/* Timeline dos 7 Marcos Operacionais FComex */}
        <div className="space-y-3 pt-2 relative z-10">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <Clock className="w-4 h-4 text-blue-400" />
              <span>Trilha Completa de Marcos Operacionais (FComex x Siscomex)</span>
            </h3>
            <span className="text-[11px] font-mono text-slate-400">7 Marcos Monitorados</span>
          </div>

          <div className="space-y-2">
            {milestones.map((m, idx) => (
              <div 
                key={m.codigo}
                className={`p-3 rounded-xl border flex flex-col sm:flex-row sm:items-center justify-between gap-2 transition-all ${
                  m.concluido 
                    ? 'bg-slate-900/80 border-slate-800' 
                    : 'bg-slate-950/40 border-slate-900/60 opacity-60'
                }`}
              >
                <div className="flex items-center gap-3">
                  <div className={`w-7 h-7 rounded-lg flex items-center justify-center font-mono text-xs font-bold ${
                    m.concluido 
                      ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30' 
                      : 'bg-slate-800 text-slate-500 border border-slate-700'
                  }`}>
                    {idx + 1}
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-bold text-white">{m.etapa}</span>
                      <span className="text-[10px] font-mono px-1.5 py-0.2 rounded bg-slate-800 text-slate-400 border border-slate-700">
                        {m.codigo}
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-400">{m.descricao}</p>
                  </div>
                </div>

                <div className="flex items-center gap-4 self-end sm:self-center">
                  {m.leadTimeDias !== undefined && (
                    <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-blue-950/80 text-blue-300 border border-blue-800/60">
                      {m.leadTimeLabel}: <strong>{m.leadTimeDias}d</strong>
                    </span>
                  )}
                  <div className="text-right">
                    <span className="text-xs font-mono font-bold text-slate-200">
                      {m.data ? formatDatePtBr(m.data) : "Pendente"}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Rodapé do Modal */}
        <div className="pt-3 border-t border-slate-800 flex items-center justify-between text-xs font-mono text-slate-400 relative z-10">
          <span>Identificador de Auditoria: {process.id}</span>
          <button
            onClick={onClose}
            className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-white rounded-xl text-xs font-bold transition-all"
          >
            Fechar Ficha
          </button>
        </div>

      </div>
    </div>
  );
}
