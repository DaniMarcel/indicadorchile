import type { IndicatorUnit } from "./types";

const MONTHS_ES = [
  "enero",
  "febrero",
  "marzo",
  "abril",
  "mayo",
  "junio",
  "julio",
  "agosto",
  "septiembre",
  "octubre",
  "noviembre",
  "diciembre",
];

const MONTHS_SHORT_ES = [
  "ene",
  "feb",
  "mar",
  "abr",
  "may",
  "jun",
  "jul",
  "ago",
  "sep",
  "oct",
  "nov",
  "dic",
];

/**
 * Deterministic es-CL number formatter (dot thousands, comma decimals)
 * avoiding runtime ICU differences between Node SSR and browser hydration.
 */
export function formatNumberCL(value: number, decimals = 2): string {
  if (!Number.isFinite(value)) return "—";
  const sign = value < 0 ? "-" : "";
  const abs = Math.abs(value);
  const fixed = abs.toFixed(decimals);
  const [intPart, decPart] = fixed.split(".");
  const grouped = intPart.replace(/\B(?=(\d{3})+(?!\d))/g, ".");
  return decPart !== undefined ? `${sign}${grouped},${decPart}` : `${sign}${grouped}`;
}

export function formatCLP(value: number, decimals = 0): string {
  if (!Number.isFinite(value)) return "—";
  return `$${formatNumberCL(value, decimals)}`;
}

export function formatUSD(value: number, decimals = 2): string {
  if (!Number.isFinite(value)) return "—";
  return `US$${formatNumberCL(value, decimals)}`;
}

export function formatPercent(value: number, decimals = 2, showSign = false): string {
  if (!Number.isFinite(value)) return "—";
  const prefix = showSign && value > 0 ? "+" : "";
  return `${prefix}${formatNumberCL(value, decimals)}%`;
}

export function formatIndicatorValue(
  value: number,
  unit: IndicatorUnit,
  decimals?: number
): string {
  if (unit === "CLP") {
    return formatCLP(value, decimals ?? (Math.abs(value) >= 10000 && Number.isInteger(value) ? 0 : 2));
  }
  if (unit === "USD") {
    return formatUSD(value, decimals ?? 2);
  }
  return formatPercent(value, decimals ?? 2);
}

export function formatDelta(
  value: number | undefined,
  unit: IndicatorUnit,
  decimals = 2
): string {
  if (value === undefined || !Number.isFinite(value)) return "0,00";
  const sign = value > 0 ? "+" : value < 0 ? "-" : "";
  const abs = Math.abs(value);
  if (unit === "CLP") return `${sign}$${formatNumberCL(abs, decimals)}`;
  if (unit === "USD") return `${sign}US$${formatNumberCL(abs, decimals)}`;
  return `${sign}${formatNumberCL(abs, decimals)} pp`;
}

export function toIsoDate(raw: string): string {
  if (!raw) return "2026-12-30";
  return raw.slice(0, 10);
}

export function formatDateLongCL(isoDate: string): string {
  const clean = toIsoDate(isoDate);
  const parts = clean.split("-");
  if (parts.length !== 3) return clean;
  const year = Number.parseInt(parts[0], 10);
  const monthIdx = Number.parseInt(parts[1], 10) - 1;
  const day = Number.parseInt(parts[2], 10);
  if (!year || monthIdx < 0 || monthIdx > 11 || !day) return clean;
  return `${day} de ${MONTHS_ES[monthIdx]} de ${year}`;
}

export function formatDateShortCL(isoDate: string): string {
  const clean = toIsoDate(isoDate);
  const parts = clean.split("-");
  if (parts.length !== 3) return clean;
  const year = parts[0];
  const monthIdx = Number.parseInt(parts[1], 10) - 1;
  const day = String(Number.parseInt(parts[2], 10)).padStart(2, "0");
  if (monthIdx < 0 || monthIdx > 11) return clean;
  return `${day} ${MONTHS_SHORT_ES[monthIdx]} ${year}`;
}

export function formatMonthYearCL(isoDate: string): string {
  const clean = toIsoDate(isoDate);
  const parts = clean.split("-");
  if (parts.length < 2) return clean;
  const year = parts[0];
  const monthIdx = Number.parseInt(parts[1], 10) - 1;
  if (monthIdx < 0 || monthIdx > 11) return clean;
  return `${MONTHS_ES[monthIdx]} ${year}`;
}
