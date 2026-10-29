import React, { useState } from "react";
import { 
  X, Calendar, Building2, Anchor, Clock, CheckCircle2, AlertTriangle, FileText, 
  Package, Truck, Ship, Plane, MapPin, Scale, ArrowRight, ShieldCheck, Check,
  ExternalLink, Layers, ClipboardList, MessageSquare, DollarSign, Box, Receipt, AlertCircle
} from "lucide-react";
import type { SavoyProcessItem } from "../types";
import { formatDatePtBr, formatNumberBr } from "../utils";
import { getTranslation, Language } from "../i18n";

interface ProcessDetailModalProps {
  process: SavoyProcessItem | null;
  onClose: () => void;
  language?: Language;
}

export function ProcessDetailModal({ 
  process, 
  onClose, 
  language = "pt"
}: ProcessDetailModalProps) {
  if (!process) return null;

  const [activeTab, setActiveTab] = useState<"geral" | "farol" | "containers" | "invoices" | "produtos" | "observacoes">("geral");

  const getFarolBadge = (farol: string) => {
    switch (farol) {
      case "no_prazo":
        return { label: "No Prazo (Farol Verde)", color: "bg-emerald-500/20 text-emerald-300 border-emerald-500/40" };
      case "atencao":
        return { label: "Atenção / Próximo do Limite", color: "bg-amber-500/20 text-amber-300 border-amber-500/40" };
      case "atrasado":
        return { label: "Atrasado (Farol Vermelho)", color: "bg-rose-500/20 text-rose-300 border-rose-500/40" };
      default:
        return { label: "Concluído / Desembaraçado", color: "bg-blue-500/20 text-blue-300 border-blue-500/40" };
    }
  };

  const getCanalBadge = (canal: string) => {
    const c = (canal || "").toUpperCase();
    if (c.includes("VERDE")) return "bg-emerald-500/20 text-emerald-300 border-emerald-500/40";
    if (c.includes("AMARELO")) return "bg-amber-500/20 text-amber-300 border-amber-500/40";
    if (c.includes("VERMELHO")) return "bg-rose-500/20 text-rose-300 border-rose-500/40";
    if (c.includes("CINZA")) return "bg-slate-700/50 text-slate-300 border-slate-600/40";
    return "bg-slate-800/80 text-slate-400 border-slate-700/40";
  };

  const getModalIcon = (via: string) => {
    if (via === "Marítimo") return <Ship className="w-4 h-4 text-cyan-400" />;
    if (via === "Aéreo") return <Plane className="w-4 h-4 text-indigo-400" />;
    return <Truck className="w-4 h-4 text-amber-400" />;
  };

  const farolInfo = getFarolBadge(process.farolStatus);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 backdrop-blur-md animate-fadeIn" style={{background:'rgba(8,14,26,0.88)'}}>
      <div className="rounded-2xl max-w-5xl w-full max-h-[92vh] overflow-y-auto shadow-2xl space-y-5 p-6 relative bg-slate-900 border border-slate-800 text-slate-100">
        
        {/* Glow de fundo */}
        <div className="absolute top-0 right-0 w-80 h-80 bg-amber-500/10 rounded-full blur-3xl pointer-events-none" />

        {/* HEADER DA FICHA DO PROCESSO (SAVOY) */}
        <div className="flex items-start justify-between pb-4 border-b border-slate-800 relative z-10">
          <div className="space-y-1">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-[10px] font-mono font-bold uppercase tracking-widest text-amber-400 bg-amber-950/80 px-2.5 py-0.5 rounded border border-amber-800/50 flex items-center gap-1">
                <FileText className="w-3 h-3 text-amber-400" /> 
                Savoy Indústria de Cosméticos
              </span>

              <span className={`text-[10px] font-mono font-bold uppercase tracking-widest px-2.5 py-0.5 rounded border flex items-center gap-1 ${
                process.viaTransporte === 'Marítimo' ? 'bg-cyan-950 text-cyan-300 border-cyan-800/50' :
                process.viaTransporte === 'Rodoviário' ? 'bg-amber-950 text-amber-300 border-amber-800/50' :
                'bg-indigo-950 text-indigo-300 border-indigo-800/50'
              }`}>
                {getModalIcon(process.viaTransporte)}
                {process.viaTransporte}
              </span>

              <span className={`text-[10px] font-mono font-bold uppercase tracking-widest px-2.5 py-0.5 rounded border ${farolInfo.color}`}>
                {farolInfo.label}
              </span>

              <span className={`text-[10px] font-mono font-bold uppercase tracking-widest px-2.5 py-0.5 rounded border ${getCanalBadge(process.canalRfb)}`}>
                Canal RFB: {process.canalRfb}
              </span>
            </div>
            
            <h2 className="text-2xl font-black text-white flex items-center gap-3 pt-1">
              <span>{process.numeroProcesso}</span>
              <span className="text-base font-mono text-slate-400 font-normal">
                Ref. Savoy: <strong className="text-amber-300">{process.refCliente || process.refCliente}</strong>
              </span>
            </h2>

            <p className="text-xs text-slate-400 flex items-center gap-2">
              <MapPin className="w-3.5 h-3.5 text-amber-400" />
              <span>{process.portoFronteira}</span>
              <span>•</span>
              <span className="text-slate-300">Exportador: <strong>{process.exportador}</strong></span>
              {process.documentId && (
                <>
                  <span>•</span>
                  <span className="font-mono text-cyan-400">BPM DocumentID: #{process.documentId}</span>
                </>
              )}
            </p>
          </div>

          <button 
            onClick={onClose}
            className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 transition border border-slate-700/60"
            title="Fechar Modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* NAVEGAÇÃO DE ABAS DENTRO DO MODAL */}
        <div className="flex flex-wrap items-center gap-2 border-b border-slate-800 pb-2 relative z-10">
          <button
            onClick={() => setActiveTab("geral")}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition flex items-center gap-1.5 ${
              activeTab === "geral" ? "bg-amber-500 text-slate-950 font-black" : "text-slate-400 hover:bg-slate-800"
            }`}
          >
            <FileText className="w-3.5 h-3.5" />
            Visão Geral & FCOMEX
          </button>

          <button
            onClick={() => setActiveTab("farol")}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition flex items-center gap-1.5 ${
              activeTab === "farol" ? "bg-amber-500 text-slate-950 font-black" : "text-slate-400 hover:bg-slate-800"
            }`}
          >
            <Clock className="w-3.5 h-3.5" />
            Farol & Prazos
          </button>

          <button
            onClick={() => setActiveTab("containers")}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition flex items-center gap-1.5 ${
              activeTab === "containers" ? "bg-amber-500 text-slate-950 font-black" : "text-slate-400 hover:bg-slate-800"
            }`}
          >
            <Box className="w-3.5 h-3.5" />
            Contêineres ({process.containers?.length || 0})
          </button>

          <button
            onClick={() => setActiveTab("invoices")}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition flex items-center gap-1.5 ${
              activeTab === "invoices" ? "bg-amber-500 text-slate-950 font-black" : "text-slate-400 hover:bg-slate-800"
            }`}
          >
            <Receipt className="w-3.5 h-3.5" />
            Faturas ({process.invoices?.length || 0})
          </button>

          <button
            onClick={() => setActiveTab("produtos")}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition flex items-center gap-1.5 ${
              activeTab === "produtos" ? "bg-amber-500 text-slate-950 font-black" : "text-slate-400 hover:bg-slate-800"
            }`}
          >
            <Package className="w-3.5 h-3.5" />
            Itens & NCMs ({process.produtos?.length || 0})
          </button>

          <button
            onClick={() => setActiveTab("observacoes")}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition flex items-center gap-1.5 ${
              activeTab === "observacoes" ? "bg-amber-500 text-slate-950 font-black" : "text-slate-400 hover:bg-slate-800"
            }`}
          >
            <MessageSquare className="w-3.5 h-3.5" />
            Timeline BPM ({process.observacoes?.length || 0})
          </button>
        </div>

        {/* CONTEÚDO DA ABA 1: VISÃO GERAL */}
        {activeTab === "geral" && (
          <div className="space-y-4 relative z-10">
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div className="p-3 rounded-xl border bg-slate-950/80 border-slate-800">
                <span className="text-[10px] font-mono uppercase text-slate-400 block mb-1">Mercadoria / Insumo</span>
                <span className="text-xs font-bold text-white block truncate" title={process.produto}>{process.produto}</span>
                <span className="text-[10px] text-slate-400 font-mono mt-0.5 block truncate">
                  {process.exportador}
                </span>
              </div>

              <div className="p-3 rounded-xl border bg-slate-950/80 border-slate-800">
                <span className="text-[10px] font-mono uppercase text-slate-400 block mb-1">Declaração Aduaneira</span>
                <span className="text-xs font-bold font-mono text-white block">
                  {process.tipoDocumento}: {process.diNumero || "Pendente"}
                </span>
                <span className="text-[10px] text-slate-400 font-mono mt-0.5 block">
                  Data: {process.dataRegistroDi ? formatDatePtBr(process.dataRegistroDi) : "Aguardando"}
                </span>
              </div>

              <div className="p-3 rounded-xl border bg-slate-950/80 border-slate-800">
                <span className="text-[10px] font-mono uppercase text-slate-400 block mb-1">Valor CIF (USD)</span>
                <span className="text-base font-black font-mono text-emerald-400 block">
                  $ {formatNumberBr(process.cifUsd)}
                </span>
                <span className="text-[10px] text-slate-400 font-mono mt-0.5 block">
                  R$ {formatNumberBr(process.cifBrl)} BRL
                </span>
              </div>

              <div className="p-3 rounded-xl border bg-slate-950/80 border-slate-800">
                <span className="text-[10px] font-mono uppercase text-slate-400 block mb-1">Impostos Totais</span>
                <span className="text-base font-black font-mono text-cyan-400 block">
                  R$ {formatNumberBr(process.impostosTotal)}
                </span>
                <span className="text-[10px] text-slate-400 font-mono mt-0.5 block">
                  II, IPI, PIS, COFINS, ICMS
                </span>
              </div>
            </div>

            {/* MARCOS CRONOLÓGICOS */}
            <div className="bg-slate-950 border border-slate-800 rounded-xl p-4 space-y-3">
              <h4 className="text-xs font-bold text-slate-300 uppercase tracking-wider">
                Marcos Temporais do Processo
              </h4>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                <div className="p-2.5 rounded-lg bg-slate-900 border border-slate-800">
                  <span className="text-[10px] text-slate-400 block">1. Embarque Internacional</span>
                  <span className="font-bold text-white font-mono mt-0.5 block">
                    {process.dataEmbarque ? formatDatePtBr(process.dataEmbarque) : "Pendente"}
                  </span>
                </div>
                <div className="p-2.5 rounded-lg bg-slate-900 border border-slate-800">
                  <span className="text-[10px] text-slate-400 block">2. Chegada no Porto/Recinto</span>
                  <span className="font-bold text-white font-mono mt-0.5 block">
                    {process.dataChegada ? formatDatePtBr(process.dataChegada) : "Pendente"}
                  </span>
                </div>
                <div className="p-2.5 rounded-lg bg-slate-900 border border-slate-800">
                  <span className="text-[10px] text-slate-400 block">3. Desembaraço Aduaneiro</span>
                  <span className="font-bold text-emerald-400 font-mono mt-0.5 block">
                    {process.dataDesembaraco ? formatDatePtBr(process.dataDesembaraco) : "Pendente"}
                  </span>
                </div>
                <div className="p-2.5 rounded-lg bg-slate-900 border border-slate-800">
                  <span className="text-[10px] text-slate-400 block">4. Entrega na Planta Savoy</span>
                  <span className="font-bold text-cyan-400 font-mono mt-0.5 block">
                    {process.dataEntrega ? formatDatePtBr(process.dataEntrega) : "Em Transporte / Aberto"}
                  </span>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* CONTEÚDO DA ABA 2: FAROL & PRAZOS */}
        {activeTab === "farol" && (
          <div className="space-y-4 relative z-10">
            <div className="p-4 rounded-xl border bg-slate-950 border-slate-800 space-y-3">
              <div className="flex items-center justify-between">
                <div>
                  <span className="text-[10px] font-mono uppercase text-slate-400 block">Status Operacional</span>
                  <h3 className="text-base font-black text-white">{process.statusGeral}</h3>
                </div>
                <div className={`px-4 py-2 rounded-xl text-xs font-bold border ${farolInfo.color}`}>
                  {farolInfo.label}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-3 border-t border-slate-800 text-xs">
                <div>
                  <span className="text-slate-400 block">Dias Úteis Decorridos (Farol):</span>
                  <span className="text-lg font-black font-mono text-white">
                    {process.farolDiasUteis} dias úteis
                  </span>
                </div>
                <div>
                  <span className="text-slate-400 block">Status Aduaneiro:</span>
                  <span className="font-bold text-amber-300 font-mono">
                    {process.statusAduaneiro}
                  </span>
                </div>
                <div>
                  <span className="text-slate-400 block">Canal da Receita Federal:</span>
                  <span className="font-bold text-emerald-400 font-mono">
                    Canal {process.canalRfb}
                  </span>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* CONTEÚDO DA ABA 3: CONTÊINERES */}
        {activeTab === "containers" && (
          <div className="space-y-3 relative z-10">
            {(!process.containers || process.containers.length === 0) ? (
              <div className="p-8 text-center bg-slate-950 rounded-xl border border-slate-800 text-slate-400 text-xs">
                Nenhum contêiner registrado para este processo (ou modal aéreo/rodoviário solto).
              </div>
            ) : (
              <div className="overflow-x-auto rounded-xl border border-slate-800 bg-slate-950">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-900 text-slate-400 uppercase text-[10px] font-mono border-b border-slate-800">
                    <tr>
                      <th className="py-2.5 px-3">Número do Contêiner</th>
                      <th className="py-2.5 px-3">Coleta da Carga</th>
                      <th className="py-2.5 px-3">Prev. Entrega na Planta</th>
                      <th className="py-2.5 px-3">Entrega Efetiva</th>
                      <th className="py-2.5 px-3">Limite de Devolução</th>
                      <th className="py-2.5 px-3">Data Devolução</th>
                      <th className="py-2.5 px-3">Status Demurrage</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800">
                    {process.containers.map((c, i) => (
                      <tr key={i} className="hover:bg-slate-900/50">
                        <td className="py-2.5 px-3 font-mono font-bold text-white">{c.numero}</td>
                        <td className="py-2.5 px-3 font-mono text-slate-300">{c.coletaCarga ? formatDatePtBr(c.coletaCarga) : "-"}</td>
                        <td className="py-2.5 px-3 font-mono text-amber-300">{c.prevEntregaPlanta ? formatDatePtBr(c.prevEntregaPlanta) : "-"}</td>
                        <td className="py-2.5 px-3 font-mono text-emerald-300">{c.entregaPlanta ? formatDatePtBr(c.entregaPlanta) : "Em transporte"}</td>
                        <td className="py-2.5 px-3 font-mono text-slate-300">{c.limiteDevolucao ? formatDatePtBr(c.limiteDevolucao) : "-"}</td>
                        <td className="py-2.5 px-3 font-mono text-slate-300">{c.devolucao ? formatDatePtBr(c.devolucao) : "Pendente"}</td>
                        <td className="py-2.5 px-3">
                          {c.isDemurrage ? (
                            <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-rose-500/20 text-rose-300 border border-rose-500/30">
                              ⚠️ Risco Demurrage
                            </span>
                          ) : c.devolucao ? (
                            <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                              ✓ Devolvido
                            </span>
                          ) : (
                            <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-blue-500/20 text-blue-300 border border-blue-500/30">
                              No Prazo
                            </span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {/* CONTEÚDO DA ABA 4: FATURAS / INVOICES */}
        {activeTab === "invoices" && (
          <div className="space-y-3 relative z-10">
            {(!process.invoices || process.invoices.length === 0) ? (
              <div className="p-8 text-center bg-slate-950 rounded-xl border border-slate-800 text-slate-400 text-xs">
                Nenhuma fatura comercial vinculada no BPM.
              </div>
            ) : (
              <div className="overflow-x-auto rounded-xl border border-slate-800 bg-slate-950">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-900 text-slate-400 uppercase text-[10px] font-mono border-b border-slate-800">
                    <tr>
                      <th className="py-2.5 px-3">Item</th>
                      <th className="py-2.5 px-3">Número da Invoice</th>
                      <th className="py-2.5 px-3">Data de Emissão</th>
                      <th className="py-2.5 px-3">Valor Total</th>
                      <th className="py-2.5 px-3">Vencimento</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800">
                    {process.invoices.map((inv, i) => (
                      <tr key={i} className="hover:bg-slate-900/50">
                        <td className="py-2.5 px-3 font-mono text-slate-500">#{inv.id}</td>
                        <td className="py-2.5 px-3 font-mono font-bold text-white">{inv.numero}</td>
                        <td className="py-2.5 px-3 font-mono text-slate-300">{inv.dataEmissao ? formatDatePtBr(inv.dataEmissao) : "-"}</td>
                        <td className="py-2.5 px-3 font-mono font-bold text-emerald-400">$ {formatNumberBr(inv.valorTotal)}</td>
                        <td className="py-2.5 px-3 font-mono text-slate-300">{inv.dataVencimento ? formatDatePtBr(inv.dataVencimento) : "-"}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {/* CONTEÚDO DA ABA 5: PRODUTOS / NCMS */}
        {activeTab === "produtos" && (
          <div className="space-y-3 relative z-10">
            {(!process.produtos || process.produtos.length === 0) ? (
              <div className="p-8 text-center bg-slate-950 rounded-xl border border-slate-800 text-slate-400 text-xs">
                Itens e NCMs consolidados no cabeçalho do FCOMEX ({process.produto}).
              </div>
            ) : (
              <div className="overflow-x-auto rounded-xl border border-slate-800 bg-slate-950">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-900 text-slate-400 uppercase text-[10px] font-mono border-b border-slate-800">
                    <tr>
                      <th className="py-2.5 px-3">Item</th>
                      <th className="py-2.5 px-3">Nome / Descrição</th>
                      <th className="py-2.5 px-3">NCM</th>
                      <th className="py-2.5 px-3">Quantidade</th>
                      <th className="py-2.5 px-3">Valor Unitário</th>
                      <th className="py-2.5 px-3">Preço Total</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800">
                    {process.produtos.map((p, i) => (
                      <tr key={i} className="hover:bg-slate-900/50">
                        <td className="py-2.5 px-3 font-mono text-slate-500">#{p.item || i + 1}</td>
                        <td className="py-2.5 px-3 font-bold text-white">{p.nome}</td>
                        <td className="py-2.5 px-3 font-mono text-cyan-300">{p.ncm || "-"}</td>
                        <td className="py-2.5 px-3 font-mono text-slate-200">{formatNumberBr(p.quantidade)} {p.unidade}</td>
                        <td className="py-2.5 px-3 font-mono text-slate-300">$ {formatNumberBr(p.valorUnitario)}</td>
                        <td className="py-2.5 px-3 font-mono font-bold text-emerald-400">$ {formatNumberBr(p.precoTotal)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {/* CONTEÚDO DA ABA 6: OBSERVAÇÕES / TIMELINE BPM */}
        {activeTab === "observacoes" && (
          <div className="space-y-3 relative z-10">
            {(!process.observacoes || process.observacoes.length === 0) ? (
              <div className="p-8 text-center bg-slate-950 rounded-xl border border-slate-800 text-slate-400 text-xs">
                Nenhum apontamento registrado na timeline do BPM para este processo.
              </div>
            ) : (
              <div className="space-y-2">
                {process.observacoes.map((obs, i) => (
                  <div key={i} className="p-3.5 rounded-xl bg-slate-950 border border-slate-800 space-y-1.5">
                    <div className="flex items-center justify-between text-xs">
                      <div className="flex items-center gap-2">
                        <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-amber-500/10 text-amber-300 border border-amber-500/20 font-mono">
                          {obs.fase}
                        </span>
                        <span className="text-slate-400 text-[11px]">
                          Por: <strong className="text-slate-200">{obs.usuario}</strong>
                        </span>
                      </div>
                      <span className="text-[11px] font-mono text-slate-500">
                        {obs.data ? formatDatePtBr(obs.data) : "-"}
                      </span>
                    </div>
                    <p className="text-xs text-slate-200 leading-relaxed pl-1">
                      "{obs.descricao}"
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* RODAPÉ DO MODAL */}
        <div className="pt-3 border-t border-slate-800 flex items-center justify-between text-xs font-mono text-slate-400 relative z-10">
          <span>Identificador: {process.id}</span>
          <button
            onClick={onClose}
            className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-white rounded-xl text-xs font-bold transition"
          >
            Fechar Ficha
          </button>
        </div>

      </div>
    </div>
  );
}
