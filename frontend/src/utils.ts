import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatCnpj(cnpj?: string | null): string {
  if (!cnpj) return "";
  const cleaned = String(cnpj).replace(/\D/g, "");
  if (cleaned.length === 14) {
    return cleaned.replace(/^(\d{2})(\d{3})(\d{3})(\d{4})(\d{2})$/, "$1.$2.$3/$4-$5");
  }
  return String(cnpj);
}

export function formatDatePtBr(dateStr?: string | number | null): string {
  if (!dateStr || dateStr === 'N/A' || String(dateStr).trim() === '') return 'Pendente';
  const clean = String(dateStr).trim();
  const num = Number(clean);
  if (!isNaN(num) && num > 1000000000 && num < 4000000000) {
    const d = new Date(num * 1000);
    const day = String(d.getUTCDate()).padStart(2, '0');
    const month = String(d.getUTCMonth() + 1).padStart(2, '0');
    const year = d.getUTCFullYear();
    return `${day}/${month}/${year}`;
  }
  if (/^\d{4}-\d{2}-\d{2}/.test(clean)) {
    const parts = clean.substring(0, 10).split('-');
    return `${parts[2]}/${parts[1]}/${parts[0]}`;
  }
  const d = new Date(clean);
  if (!isNaN(d.getTime())) {
    const day = String(d.getDate()).padStart(2, '0');
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const year = d.getFullYear();
    return `${day}/${month}/${year}`;
  }
  return clean;
}

export function formatNumberBr(num?: number | null, decimals = 0): string {
  if (num === undefined || num === null || isNaN(num)) return "0";
  return num.toLocaleString("pt-BR", {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });
}

export function formatCurrencyUsd(val?: number | null): string {
  if (val === undefined || val === null || isNaN(val)) return "$0";
  return val.toLocaleString("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0
  });
}
