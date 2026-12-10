import type { Locale } from "./types";

const rm = new Intl.NumberFormat("en-MY", { maximumFractionDigits: 0 });

/** RM 18,000 */
export function formatRM(value: number): string {
  return `RM ${rm.format(value)}`;
}

/** RM 18k for compact labels */
export function formatRMShort(value: number): string {
  if (value >= 1000) {
    const k = value / 1000;
    return `RM ${Number.isInteger(k) ? k : k.toFixed(1)}k`;
  }
  return formatRM(value);
}

export function formatDate(iso: string, locale: Locale = "en", opts?: Intl.DateTimeFormatOptions): string {
  const [y, m, d] = iso.slice(0, 10).split("-").map(Number);
  const date = new Date(y, m - 1, d);
  return date.toLocaleDateString(locale === "ms" ? "ms-MY" : "en-MY", opts ?? { day: "numeric", month: "short", year: "numeric" });
}

export function unitLabel(unit: string, locale: Locale): string {
  const en: Record<string, string> = { package: "per package", per_pax: "per pax", per_hour: "per hour", per_day: "per day" };
  const ms: Record<string, string> = { package: "satu pakej", per_pax: "seorang", per_hour: "sejam", per_day: "sehari" };
  return (locale === "ms" ? ms : en)[unit] ?? unit;
}

/** Local YYYY-MM-DD (never UTC). */
export function todayISO(): string {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

export function cn(...classes: (string | false | null | undefined)[]): string {
  return classes.filter(Boolean).join(" ");
}
