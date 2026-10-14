import React from "react";
import { cn } from "../utils";
import { TrendingUp, TrendingDown, Activity, LucideIcon } from "lucide-react";

interface KpiCardProps {
  title: string;
  value: string | number;
  change?: string;
  isPositive?: boolean;
  target?: string;
  status?: "positive" | "warning" | "negative" | "neutral";
  subtitle?: string;
  icon?: LucideIcon | React.ComponentType<{ className?: string }> | React.ReactNode;
  trend?: { value: string; isPositive: boolean };
  variant?: "blue" | "emerald" | "amber" | "purple" | "indigo";
  className?: string;
  onClick?: () => void;
}

export function KpiCard({
  title,
  value,
  change,
  isPositive,
  target,
  status,
  subtitle,
  icon,
  trend,
  variant = "blue",
  className,
  onClick
}: KpiCardProps) {
  const isPos = trend ? trend.isPositive : isPositive !== undefined ? isPositive : true;
  const changeText = trend ? trend.value : change;

  const statusBorder = status === "positive" 
    ? "border-l-4 border-l-emerald-400" 
    : status === "warning" 
    ? "border-l-4 border-l-amber-400" 
    : status === "negative" 
    ? "border-l-4 border-l-rose-500" 
    : isPos 
    ? "border-l-4 border-l-emerald-400" 
    : "border-l-4 border-l-rose-500";

  const variantStyles = {
    blue: "hover:border-blue-500/60 hover:shadow-blue-950/40",
    emerald: "hover:border-emerald-500/60 hover:shadow-emerald-950/40",
    amber: "hover:border-amber-500/60 hover:shadow-amber-950/40",
    purple: "hover:border-purple-500/60 hover:shadow-purple-950/40",
    indigo: "hover:border-indigo-500/60 hover:shadow-indigo-950/40"
  };

  const renderIcon = () => {
    if (!icon) {
      return <Activity className="w-4 h-4 text-slate-500 group-hover:text-blue-400 transition-colors" />;
    }
    if (React.isValidElement(icon)) {
      return icon;
    }
    if (typeof icon === "function" || (typeof icon === "object" && icon !== null && "$$typeof" in icon)) {
      const IconComponent = icon as React.ComponentType<{ className?: string }>;
      return <IconComponent className="w-4 h-4 text-blue-400" />;
    }
    return null;
  };

  return (
    <div 
      onClick={onClick}
      className={cn(
        "glass-panel rounded-xl p-5 flex flex-col justify-between shadow-xl transition-all duration-300 relative overflow-hidden group",
        onClick ? "cursor-pointer hover:-translate-y-1" : "",
        statusBorder,
        variantStyles[variant],
        className
      )}
    >
      {/* Glow de Fundo Sutil */}
      <div className="absolute -top-12 -right-12 w-28 h-28 bg-blue-500/5 rounded-full blur-2xl group-hover:bg-blue-500/10 transition-all" />

      <div>
        <div className="flex items-center justify-between gap-2">
          <span className="text-[10px] font-mono font-bold uppercase text-slate-400 tracking-wider flex items-center gap-1.5">
            {title}
          </span>
          <div className="p-2 rounded-lg border group-hover:scale-110 transition-transform" style={{background:'var(--bg-card-alt)', borderColor:'var(--border-base)', color:'#60A5FA'}}>
            {renderIcon()}
          </div>
        </div>

        {target && (
          <div className="text-[10px] font-mono text-cyan-400 font-semibold mt-0.5">
            {target}
          </div>
        )}

        {subtitle && (
          <p className="text-[11px] text-slate-400 mt-1 font-sans leading-tight">
            {subtitle}
          </p>
        )}
      </div>
      
      <div className="flex items-baseline justify-between gap-2 mt-4 pt-2" style={{borderTop:'1px solid var(--border-subtle)'}}>
        <span className="text-3xl font-black font-mono tracking-tight group-hover:text-blue-200 transition-colors" style={{color:'var(--text-heading)'}}>
          {value}
        </span>
        {changeText && (
          <span className={cn(
            "text-[11px] font-bold font-mono px-2.5 py-1 rounded-md flex items-center gap-1 shadow-sm border",
            isPos 
              ? "text-emerald-300 bg-emerald-950/60 border-emerald-800/40" 
              : "text-rose-300 bg-rose-950/60 border-rose-800/40"
          )}>
            {isPos ? <TrendingUp className="w-3 h-3 text-emerald-400" /> : <TrendingDown className="w-3 h-3 text-rose-400" />}
            {changeText}
          </span>
        )}
      </div>
    </div>
  );
}
