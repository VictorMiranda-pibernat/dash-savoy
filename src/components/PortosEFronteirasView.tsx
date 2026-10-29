import React from "react";
import { 
  MapPin, 
  Truck, 
  Ship, 
  Plane, 
  Building2, 
  CheckCircle2, 
  BarChart3, 
  PieChart as PieChartIcon,
  TrendingUp,
  Layers,
  ArrowRight
} from "lucide-react";
import { 
  ResponsiveContainer, 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  Tooltip, 
  Cell, 
  PieChart, 
  Pie, 
  Legend,
  CartesianGrid,
  LabelList 
} from "recharts";
import type { PortoDistribution, SavoyProcessItem } from "../types";
import { formatNumberBr } from "../utils";
import { ChartGradients, formatPortoChartLabel } from "./ChartComponents";

interface PortosEFronteirasViewProps {
  distribuicaoPortos: PortoDistribution[];
  processes?: SavoyProcessItem[];
  onSelectPorto?: (porto: string) => void;
}

export function PortosEFronteirasView({
  distribuicaoPortos,
  processes = [],
  onSelectPorto
}: PortosEFronteirasViewProps) {
  const totalGeral = distribuicaoPortos.reduce((acc, p) => acc + p.quantidade, 0) || 1;

  // Classifica o tipo de recinto
  const getPortoMeta = (nome: string) => {
    const n = nome.toUpperCase();
    if (n.includes("BORJA") || n.includes("URUGUAIANA") || n.includes("FOZ") || n.includes("CHU") || n.includes("LIVRAMENTO") || n.includes("JAGUARAO") || n.includes("DIONISIO")) {
      return { tipo: "Fronteira Terrestre", icon: Truck, color: "text-amber-400", bg: "bg-amber-500/10", border: "border-amber-500/30" };
    }
    if (n.includes("AEROPORTO") || n.includes("GUARULHOS") || n.includes("VIRACOPOS")) {
      return { tipo: "Aeroporto Internacional", icon: Plane, color: "text-indigo-400", bg: "bg-indigo-500/10", border: "border-indigo-500/30" };
    }
    return { tipo: "Porto Marítimo", icon: Ship, color: "text-cyan-400", bg: "bg-cyan-500/10", border: "border-cyan-500/30" };
  };

  // Cores personalizadas para o gráfico de barras
  const barColors = [
    "#3b82f6", "#06b6d4", "#6366f1", "#10b981", "#f59e0b", 
    "#ec4899", "#8b5cf6", "#14b8a6", "#f97316", "#64748b"
  ];

  // Dados para o Gráfico de Barras (Top 8 simplificados)
  const chartBarData = distribuicaoPortos.slice(0, 8).map((p, idx) => ({
    name: formatPortoChartLabel(p.porto),
    nomeCompleto: p.porto,
    processos: p.quantidade,
    percentual: p.percentual,
    color: barColors[idx % barColors.length]
  }));

  // Dados para o Gráfico Donut de Modal nos Pontos de Entrada
  let totalRodov = 0;
  let totalMarit = 0;
  let totalAereo = 0;

  distribuicaoPortos.forEach(p => {
    totalRodov += p.rodoviario || 0;
    totalMarit += p.maritimo || 0;
    totalAereo += p.aereo || 0;
  });

  const chartModalData = [
    { name: "Fronteiras Terrestres (Rodoviário)", value: totalRodov, color: "#f59e0b" },
    { name: "Portos Marítimos", value: totalMarit, color: "#06b6d4" },
    ...(totalAereo > 0 ? [{ name: "Aeroportos (Aéreo)", value: totalAereo, color: "#6366f1" }] : [])
  ];

  const top1 = distribuicaoPortos[0];
  const top2 = distribuicaoPortos[1];
  const top3 = distribuicaoPortos[2];

  return (
    <div className="space-y-6 animate-fadeIn font-sans">
      
      {/* ============================================================
       * HEADER DA ABA
       * ============================================================ */}
      <div className="p-6 rounded-2xl border shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-4" style={{background:'var(--bg-card)', borderColor:'var(--border-base)'}}>
        <div className="space-y-1">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-[10px] font-mono font-bold uppercase tracking-widest px-2.5 py-0.5 rounded-full bg-cyan-500/20 text-cyan-300 border border-cyan-500/30 flex items-center gap-1.5">
              <MapPin className="w-3.5 h-3.5 text-cyan-400" />
              PONTOS DE ENTRADA & RECINTOS ALFANDEGADOS
            </span>
            <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-blue-500/20 text-blue-300 border border-blue-500/30 font-bold">
              Savoy FOODS
            </span>
          </div>

          <h2 className="text-xl font-black text-white tracking-wide">
            Distribuição por Ponto de Ingresso no Brasil
          </h2>
          <p className="text-xs text-slate-300 max-w-3xl leading-relaxed">
            Mapeamento analítico e volumetria das cargas da Savoy Indústria de Cosméticos por inspetoria e alfândega da Receita Federal.
            Acompanhe a concentração de entrada entre as fronteiras do Mercosul e os portos marítimos.
          </p>
        </div>

        <div className="flex items-center gap-2 bg-slate-900/90 border border-slate-800 px-4 py-2.5 rounded-xl shrink-0">
          <Layers className="w-5 h-5 text-blue-400" />
          <div className="text-right">
            <div className="text-[10px] font-mono uppercase text-slate-400">Total Despachado</div>
            <div className="text-base font-black text-white font-mono">{formatNumberBr(totalGeral)} processos</div>
          </div>
        </div>
      </div>

      {/* ============================================================
       * CARDS DE DESTAQUE DOS 3 MAIORES RECINTOS
       * ============================================================ */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {top1 && (
          <div className="p-5 rounded-2xl bg-gradient-to-br from-blue-950/60 to-slate-900/80 border border-blue-700/50 shadow-xl space-y-2 relative overflow-hidden">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-blue-300 bg-blue-900/80 px-2 py-0.5 rounded border border-blue-500/40">
                #1 Maior Volume
              </span>
              <Truck className="w-4 h-4 text-amber-400" />
            </div>
            <h3 className="text-lg font-black text-white truncate" title={top1.porto}>
              {top1.porto}
            </h3>
            <div className="flex items-baseline gap-2">
              <span className="text-3xl font-black font-mono text-white">{top1.quantidade}</span>
              <span className="text-xs font-mono font-bold text-blue-400">processos ({top1.percentual}%)</span>
            </div>
            <p className="text-[11px] text-slate-300">
              Principal fronteira rodoviária do Mercosul • São Borja (Ponte Internacional)
            </p>
          </div>
        )}

        {top2 && (
          <div className="p-5 rounded-2xl bg-gradient-to-br from-cyan-950/50 to-slate-900/80 border border-cyan-800/40 shadow-xl space-y-2 relative overflow-hidden">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-cyan-300 bg-cyan-900/80 px-2 py-0.5 rounded border border-cyan-500/40">
                #2 Segundo Maior
              </span>
              <Truck className="w-4 h-4 text-amber-400" />
            </div>
            <h3 className="text-lg font-black text-white truncate" title={top2.porto}>
              {top2.porto}
            </h3>
            <div className="flex items-baseline gap-2">
              <span className="text-3xl font-black font-mono text-white">{top2.quantidade}</span>
              <span className="text-xs font-mono font-bold text-cyan-400">processos ({top2.percentual}%)</span>
            </div>
            <p className="text-[11px] text-slate-300">
              Alfândega de Uruguaiana • Conexão estratégica com Argentina e Chile
            </p>
          </div>
        )}

        {top3 && (
          <div className="p-5 rounded-2xl bg-gradient-to-br from-indigo-950/50 to-slate-900/80 border border-indigo-800/40 shadow-xl space-y-2 relative overflow-hidden">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-indigo-300 bg-indigo-900/80 px-2 py-0.5 rounded border border-indigo-500/40">
                #3 Terceiro Maior
              </span>
              <Truck className="w-4 h-4 text-amber-400" />
            </div>
            <h3 className="text-lg font-black text-white truncate" title={top3.porto}>
              {top3.porto}
            </h3>
            <div className="flex items-baseline gap-2">
              <span className="text-3xl font-black font-mono text-white">{top3.quantidade}</span>
              <span className="text-xs font-mono font-bold text-indigo-400">processos ({top3.percentual}%)</span>
            </div>
            <p className="text-[11px] text-slate-300">
              Foz do Iguaçu • Porto Seco da Tríplice Fronteira (Paraguai/Argentina)
            </p>
          </div>
        )}
      </div>

      {/* ============================================================
       * GRÁFICOS VISUAIS: RANKING DE BARRAS & PIZZA DE MODAIS
       * ============================================================ */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Gráfico 1: Ranking dos Principais Portos e Fronteiras (2/3 colunas) */}
        <div className="lg:col-span-2 p-5 rounded-2xl border shadow-xl flex flex-col justify-between" style={{background:'var(--bg-card)', borderColor:'var(--border-base)'}}>
          <div className="flex items-center justify-between pb-3 mb-2 border-b" style={{borderColor:'var(--border-base)'}}>
            <div>
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                <BarChart3 className="w-4 h-4 text-cyan-400" />
                <span>Ranking de Cargas por Ponto de Entrada (Top 8)</span>
              </h3>
              <p className="text-[11px] text-slate-400">Processos de importação desembaraçados por recinto alfandegado</p>
            </div>
            <span className="text-[10px] font-mono text-slate-400 bg-slate-900 px-2.5 py-1 rounded-lg border border-slate-800 font-bold">
              Total: {formatNumberBr(totalGeral)} processos
            </span>
          </div>

          <div className="h-80 w-full pt-2">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={chartBarData}
                layout="vertical"
                margin={{ top: 10, right: 45, left: 15, bottom: 5 }}
              >
                <ChartGradients />
                <CartesianGrid strokeDasharray="3 3" stroke="#334155" horizontal={false} opacity={0.35} />
                <XAxis type="number" stroke="#94a3b8" tick={{ fontSize: 11 }} />
                <YAxis 
                  dataKey="name" 
                  type="category" 
                  stroke="#94a3b8" 
                  tick={{ fontSize: 11, fontWeight: 'bold' }} 
                  width={140} 
                />
                <Tooltip
                  cursor={{ fill: "rgba(59, 130, 246, 0.1)" }}
                  content={({ active, payload }) => {
                    if (active && payload && payload.length) {
                      const data = payload[0].payload;
                      return (
                        <div className="p-3 bg-slate-900/95 border border-slate-700 rounded-xl shadow-2xl text-xs space-y-1 font-sans">
                          <strong className="text-white block font-bold">{data.nomeCompleto}</strong>
                          <div className="text-cyan-400 font-mono font-bold text-sm">
                            {formatNumberBr(data.processos)} processos
                          </div>
                          <div className="text-slate-400 text-[11px]">
                            Representa <strong>{data.percentual}%</strong> de toda a importação Savoy
                          </div>
                        </div>
                      );
                    }
                    return null;
                  }}
                />
                <Bar dataKey="processos" fill="url(#gradPortos)" radius={[0, 8, 8, 0]}>
                  {chartBarData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                  <LabelList dataKey="processos" position="right" fill="#cbd5e1" fontSize={11} fontWeight={700} formatter={(v: number) => formatNumberBr(v)} />
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Gráfico 2: Donut de Participação por Modal de Ingresso (1/3 coluna) */}
        <div className="p-5 rounded-2xl border shadow-xl flex flex-col justify-between" style={{background:'var(--bg-card)', borderColor:'var(--border-base)'}}>
          <div className="pb-3 border-b" style={{borderColor:'var(--border-base)'}}>
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <PieChartIcon className="w-4 h-4 text-amber-400" />
              <span>Modalidade do Ponto de Ingresso</span>
            </h3>
            <p className="text-[11px] text-slate-400">Proporção entre fronteiras terrestres e portos marítimos</p>
          </div>

          <div className="h-64 w-full relative flex items-center justify-center my-2">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={chartModalData}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  innerRadius={58}
                  outerRadius={84}
                  paddingAngle={4}
                  cornerRadius={6}
                >
                  {chartModalData.map((entry, index) => (
                    <Cell key={`cell-modal-${index}`} fill={entry.color} stroke="#0f172a" strokeWidth={2} />
                  ))}
                </Pie>
                <Tooltip
                  content={({ active, payload }) => {
                    if (active && payload && payload.length) {
                      const data = payload[0];
                      const pct = ((Number(data.value) / totalGeral) * 100).toFixed(1);
                      return (
                        <div className="p-3 bg-slate-900/95 border border-slate-700 rounded-xl shadow-xl text-xs space-y-1">
                          <span className="font-bold text-white block">{data.name}</span>
                          <span className="font-mono text-cyan-300 font-bold">{formatNumberBr(Number(data.value))} processos ({pct}%)</span>
                        </div>
                      );
                    }
                    return null;
                  }}
                />
              </PieChart>
            </ResponsiveContainer>

            {/* Texto Central do Donut */}
            <div className="absolute inset-0 m-auto flex flex-col items-center justify-center pointer-events-none text-center">
              <span className="text-xs font-mono text-slate-400">Rodoviário</span>
              <span className="text-lg font-black text-amber-400 font-mono">
                {((totalRodov / totalGeral) * 100).toFixed(0)}%
              </span>
            </div>
          </div>

          <div className="space-y-1.5 pt-2 border-t border-slate-800 text-xs">
            {chartModalData.map(item => (
              <div key={item.name} className="flex items-center justify-between text-[11px] font-mono">
                <span className="flex items-center gap-1.5 text-slate-300 truncate max-w-[170px]" title={item.name}>
                  <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: item.color }} />
                  {item.name}
                </span>
                <span className="text-white font-bold">{item.value} processos</span>
              </div>
            ))}
          </div>
        </div>

      </div>

      {/* ============================================================
       * GRID DETALHADO DE TODOS OS PONTOS DE ENTRADA
       * ============================================================ */}
      <div className="p-5 rounded-2xl border shadow-xl" style={{background:'var(--bg-card)', borderColor:'var(--border-base)'}}>
        <div className="pb-4 mb-4 border-b flex flex-col sm:flex-row sm:items-center justify-between gap-3" style={{borderColor:'var(--border-base)'}}>
          <div>
            <h3 className="text-base font-bold text-white flex items-center gap-2">
              <MapPin className="w-5 h-5 text-cyan-400" />
              <span>Relação Detalhada de Todos os Portos e Fronteiras ({distribuicaoPortos.length} Recintos)</span>
            </h3>
            <p className="text-xs text-slate-400">
              Distribuição completa por inspetoria da Receita Federal com detalhamento modal
            </p>
          </div>
          <span className="text-xs font-mono text-slate-400 bg-slate-900 px-3 py-1 rounded-lg border border-slate-800">
            Base 100% Savoy Indústria de Cosméticos
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {distribuicaoPortos.map((p, idx) => {
            const meta = getPortoMeta(p.porto);
            const Icon = meta.icon;

            return (
              <div 
                key={idx}
                className="p-4 rounded-xl bg-slate-900/80 border border-slate-800 space-y-2.5 hover:border-blue-500/50 transition-all group"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-mono font-bold text-blue-300 bg-blue-950 px-2 py-0.5 rounded border border-blue-900">
                      #{idx + 1}
                    </span>
                    <span className={`text-[10px] font-mono px-2 py-0.5 rounded border flex items-center gap-1 ${meta.bg} ${meta.color} ${meta.border} font-bold`}>
                      <Icon className="w-3 h-3" />
                      {meta.tipo}
                    </span>
                  </div>
                  <span className="text-base font-black font-mono text-white group-hover:text-cyan-400 transition-colors">
                    {p.quantidade} processos
                  </span>
                </div>

                <h4 className="text-xs font-bold text-slate-100 group-hover:text-white transition-colors" title={p.porto}>
                  {p.porto}
                </h4>

                {/* Barra de Progresso do Volume */}
                <div className="w-full bg-slate-950 rounded-full h-2 overflow-hidden">
                  <div 
                    className="bg-gradient-to-r from-blue-500 to-cyan-400 h-full rounded-full transition-all" 
                    style={{ width: `${Math.min(100, (p.quantidade / (distribuicaoPortos[0]?.quantidade || 1)) * 100)}%` }} 
                  />
                </div>

                <div className="flex items-center justify-between text-[11px] font-mono text-slate-400 pt-1 border-t border-slate-800/80">
                  <span className="text-cyan-400 font-bold">{p.percentual}% do total</span>
                  <div className="flex items-center gap-2 text-slate-300">
                    {p.rodoviario > 0 && <span title="Rodoviário">🚛 {p.rodoviario}</span>}
                    {p.maritimo > 0 && <span title="Marítimo">🚢 {p.maritimo}</span>}
                    {p.aereo > 0 && <span title="Aéreo">✈️ {p.aereo}</span>}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

    </div>
  );
}
