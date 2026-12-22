import { addMonths } from "@/lib/dates";

export const OPEN_PRESETS = [
  { key: "6m", label: "6개월 후", months: 6 },
  { key: "1y", label: "1년 후", months: 12 },
  { key: "3y", label: "3년 후", months: 36 },
  { key: "5y", label: "5년 후", months: 60 },
  { key: "custom", label: "직접 고르기", months: 0 },
] as const;

export type PresetKey = (typeof OPEN_PRESETS)[number]["key"];

export function resolveOpenDate(preset: string, custom: string, today: string): string | null {
  const p = OPEN_PRESETS.find((x) => x.key === preset);
  if (!p) return null;
  if (p.key === "custom") return custom || null;
  return addMonths(today, p.months);
}
