import React from "react";
import { formatNumberBr } from "../utils";

// Tooltip estilizado padrão executivo com Glassmorphism
export const CustomGlassTooltip = ({ active, payload, label }: any) => {
  if (!active || !payload || !payload.length) return null;

  return (
    <div className="p-3.5 bg-slate-900/95 backdrop-blur-md border border-slate-700/80 rounded-xl shadow-2xl text-xs space-y-2 min-w-[200px] z-50">
      {label && (
        <div className="font-bold text-white border-b border-slate-800 pb-1 flex items-center justify-between text-[11px] tracking-wide">
          <span>{label}</span>
        </div>
      )}
      <div className="space-y-1.5">
        {payload.map((item: any, idx: number) => {
          const val = Number(item.value);
          const color = item.color || item.fill || "#38bdf8";
          return (
            <div key={idx} className="flex items-center justify-between gap-3 text-[11px]">
              <span className="flex items-center gap-1.5 text-slate-300">
                <span className="w-2.5 h-2.5 rounded-full shrink-0 shadow-sm" style={{ backgroundColor: color }} />
                <span>{item.name || item.dataKey}</span>
              </span>
              <span className="font-mono font-bold text-white">
                {val.toLocaleString("pt-BR")} <span className="text-[10px] text-slate-400 font-normal">processos</span>
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
};

// Tooltip específico para rankings (ex: Portos e Produtos com percentual)
export const CustomRankingTooltip = ({ active, payload }: any) => {
  if (!active || !payload || !payload.length) return null;
  const data = payload[0].payload;

  return (
    <div className="p-3.5 bg-slate-900/95 backdrop-blur-md border border-slate-700/80 rounded-xl shadow-2xl text-xs space-y-1.5 min-w-[210px] z-50">
      <div className="font-bold text-white border-b border-slate-800 pb-1">
        {data.nomeCompleto || data.porto || data.produto}
      </div>
      <div className="flex items-center justify-between text-[11px]">
        <span className="text-slate-400">Total de Processos:</span>
        <span className="font-mono font-bold text-cyan-400">
          {formatNumberBr(data.quantidade || data.processos)} processos
        </span>
      </div>
      {data.percentual !== undefined && (
        <div className="flex items-center justify-between text-[11px]">
          <span className="text-slate-400">Participação:</span>
          <span className="font-mono font-bold text-emerald-400">
            {data.percentual}% do volume
          </span>
        </div>
      )}
    </div>
  );
};

// Bloco SVG de Definições de Gradientes Modernos
export const ChartGradients = () => (
  <defs>
    {/* Rodoviário: Amber Glow */}
    <linearGradient id="gradRodoviario" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stopColor="#fbbf24" stopOpacity={0.95} />
      <stop offset="100%" stopColor="#d97706" stopOpacity={0.8} />
    </linearGradient>

    {/* Marítimo: Cyan/Sky Blue */}
    <linearGradient id="gradMaritimo" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stopColor="#38bdf8" stopOpacity={0.95} />
      <stop offset="100%" stopColor="#0284c7" stopOpacity={0.8} />
    </linearGradient>

    {/* Aéreo: Indigo/Purple */}
    <linearGradient id="gradAereo" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stopColor="#a5b4fc" stopOpacity={0.95} />
      <stop offset="100%" stopColor="#4f46e5" stopOpacity={0.8} />
    </linearGradient>

    {/* Barras Horizontais: Portos e Fronteiras */}
    <linearGradient id="gradPortos" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0%" stopColor="#0284c7" stopOpacity={0.85} />
      <stop offset="100%" stopColor="#38bdf8" stopOpacity={1} />
    </linearGradient>

    {/* Barras Horizontais: Produtos */}
    <linearGradient id="gradProdutos" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0%" stopColor="#059669" stopOpacity={0.85} />
      <stop offset="100%" stopColor="#34d399" stopOpacity={1} />
    </linearGradient>

    {/* Canais RFB: Verde = verde, Laranja = laranja, Vermelho = vermelho, Cinza = cinza, Neutro = cinza */}
    <linearGradient id="gradCanalVerde" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stopColor="#34d399" />
      <stop offset="100%" stopColor="#059669" />
    </linearGradient>
    <linearGradient id="gradCanalLaranja" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stopColor="#fb923c" />
      <stop offset="100%" stopColor="#ea580c" />
    </linearGradient>
    <linearGradient id="gradCanalAmarelo" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stopColor="#fb923c" />
      <stop offset="100%" stopColor="#ea580c" />
    </linearGradient>
    <linearGradient id="gradCanalVermelho" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stopColor="#f87171" />
      <stop offset="100%" stopColor="#dc2626" />
    </linearGradient>
    <linearGradient id="gradCanalCinza" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stopColor="#94a3b8" />
      <stop offset="100%" stopColor="#64748b" />
    </linearGradient>
    <linearGradient id="gradCanalNeutro" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stopColor="#64748b" />
      <stop offset="100%" stopColor="#334155" />
    </linearGradient>
  </defs>
);

// Obter cor sólida exata por nome de canal
export function getCanalColor(canal: string): string {
  const c = (canal || "").toUpperCase();
  if (c.includes("VERDE")) return "#10b981"; // Verde
  if (c.includes("AMARELO") || c.includes("LARANJA")) return "#f97316"; // Laranja
  if (c.includes("VERMELHO")) return "#ef4444"; // Vermelho
  if (c.includes("CINZA")) return "#64748b"; // Cinza
  return "#475569"; // Cinza neutro
}

// Obter gradiente exato por nome de canal
export function getCanalGradientId(canal: string): string {
  const c = (canal || "").toUpperCase();
  if (c.includes("VERDE")) return "url(#gradCanalVerde)";
  if (c.includes("AMARELO") || c.includes("LARANJA")) return "url(#gradCanalLaranja)";
  if (c.includes("VERMELHO")) return "url(#gradCanalVermelho)";
  if (c.includes("CINZA")) return "url(#gradCanalCinza)";
  return "url(#gradCanalNeutro)";
}

// Formatador inteligente de nomes de Portos e Fronteiras para eixos de gráficos
export function formatPortoChartLabel(name: string): string {
  if (!name) return "Outros";
  let clean = name
    .replace(/^IRF\s*-\s*/i, "")
    .replace(/^ALF\s*-\s*/i, "")
    .replace(/^PORTO DE\s*/i, "")
    .replace(/^PORTO SECO\s*/i, "P. Seco ")
    .replace(/^IRF\s*/i, "")
    .replace(/^ALF\s*/i, "")
    .trim();

  // Mapeamentos limpos e elegantes com UF
  if (/AEROPORTO DE GUARULHOS|GUARULHOS/i.test(clean)) return "Guarulhos (SP)";
  if (/AEROPORTO DE VIRACOPOS|VIRACOPOS/i.test(clean)) return "Viracopos (SP)";
  if (/SÃO BORJA|SAO BORJA/i.test(clean)) return "São Borja (RS)";
  if (/URUGUAIANA/i.test(clean)) return "Uruguaiana (RS)";
  if (/FOZ DO IGUAÇU|FOZ DO IGUACU/i.test(clean)) return "Foz do Iguaçu (PR)";
  if (/CHUÍ|CHUI/i.test(clean)) return "Chuí (RS)";
  if (/SANTOS/i.test(clean)) return "Santos (SP)";
  if (/MANAUS/i.test(clean)) return "Manaus (AM)";
  if (/DIONÍSIO|DIONISIO/i.test(clean)) return "Dionísio Cerqueira (SC)";
  if (/SANTANA DO LIVRAMENTO/i.test(clean)) return "Santana do Livramento (RS)";
  if (/SÃO FRANCISCO|SAO FRANCISCO/i.test(clean)) return "São Francisco do Sul (SC)";
  if (/ITAJAÍ|ITAJAI/i.test(clean)) return "Itajaí (SC)";
  if (/PARANAGUÁ|PARANAGUA/i.test(clean)) return "Paranaguá (PR)";
  if (/RIO GRANDE/i.test(clean)) return "Rio Grande (RS)";

  return clean;
}

// Formatador elegante de nomes de Produtos para eixos de gráficos
export function formatProdutoChartLabel(name: string): string {
  if (!name) return "Outros";
  let clean = name.trim();

  // Tratamentos específicos para termos comuns da Savoy Indústria de Cosméticos
  if (/CORA[ÇC][AÃ]O|CORA/i.test(clean) && /FRANGO/i.test(clean)) return "Coração de Frango";
  if (/LEITE EM P[OÓ]/i.test(clean) && /INTEGRAL/i.test(clean)) return "Leite em Pó Integral";
  if (/LEITE EM P[OÓ]/i.test(clean) && /DESNAT/i.test(clean)) return "Leite em Pó Desnatado";
  if (/SEBO BOVINO/i.test(clean)) return "Sebo Bovino";
  if (/WHEY PROTEIN/i.test(clean)) return "Whey Protein";
  if (/MANTEIGA/i.test(clean)) return "Manteiga em Bloco";
  if (/GORDURA ANIMAL/i.test(clean)) return "Gordura Animal";
  if (/COSTELA BOVINA/i.test(clean)) return "Costela Bovina";
  if (/MIX BOVINO/i.test(clean)) return "Mix Bovino";
  if (/PICANHA/i.test(clean)) return "Picanha";
  if (/ALCATRA/i.test(clean)) return "Alcatra";
  if (/TAURINA/i.test(clean)) return "Taurina";

  clean = clean
    .toLowerCase()
    .replace(/\b\w/g, char => char.toUpperCase())
    .replace(/ De /g, " de ")
    .replace(/ Do /g, " do ")
    .replace(/ Da /g, " da ")
    .replace(/ Em /g, " em ")
    .replace(/ E /g, " e ")
    .trim();

  if (clean.length > 28) clean = clean.slice(0, 26) + "...";
  return clean;
}
