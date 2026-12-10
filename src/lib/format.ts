import type { SchoolSettings } from "@/types/settings";
import { defaultSchoolSettings } from "@/types/settings";

type Input = Partial<SchoolSettings> | SchoolSettings | undefined;
const get = (settings?: Input): SchoolSettings => ({ ...defaultSchoolSettings, ...settings });

export function formatCurrency(value: number, settings?: Input): string {
  const s = get(settings);
  if (!Number.isFinite(value)) return "—";
  const amount = new Intl.NumberFormat(s.locale || "en-PK", { maximumFractionDigits: 0 }).format(value);
  return s.currency === "PKR" ? `Rs. ${amount}` : `${s.currency} ${amount}`;
}
export function formatNumber(value: number, settings?: Input) {
  return Number.isFinite(value) ? new Intl.NumberFormat(get(settings).locale).format(value) : "—";
}
export function formatPercent(value: number, settings?: Input) {
  return Number.isFinite(value) ? new Intl.NumberFormat(get(settings).locale, { maximumFractionDigits: 1 }).format(value) + "%" : "—";
}
export function formatDate(value: Date | string | number, settings?: Input) {
  const s = get(settings), d = new Date(value);
  if (Number.isNaN(d.getTime())) return "—";
  const parts = new Intl.DateTimeFormat(s.locale, { timeZone: s.timezone, day: "2-digit", month: "2-digit", year: "numeric" }).formatToParts(d);
  const part = (type: Intl.DateTimeFormatPartTypes) => parts.find(x => x.type === type)?.value ?? "";
  if (s.dateFormat === "MM-DD-YYYY") return `${part("month")}-${part("day")}-${part("year")}`;
  if (s.dateFormat === "YYYY-MM-DD") return `${part("year")}-${part("month")}-${part("day")}`;
  return `${part("day")}-${part("month")}-${part("year")}`;
}
export function formatTime(value: Date | string | number, settings?: Input) {
  const s = get(settings), d = new Date(value);
  if (Number.isNaN(d.getTime())) return "—";
  return new Intl.DateTimeFormat(s.locale, { timeZone: s.timezone, hour: "numeric", minute: "2-digit", hour12: true }).format(d);
}
