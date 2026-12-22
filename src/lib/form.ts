import type { Visibility } from "@/lib/types";

export const str = (fd: FormData, key: string) => String(fd.get(key) ?? "").trim();
/** Keeps the writer's own spacing and line breaks; only trims trailing whitespace. */
export const text = (fd: FormData, key: string) => String(fd.get(key) ?? "").replace(/\s+$/, "");
export const bool = (fd: FormData, key: string) => fd.get(key) === "on" || fd.get(key) === "true";
export const int = (fd: FormData, key: string, fallback = 0) => {
  const n = Number.parseInt(String(fd.get(key) ?? ""), 10);
  return Number.isFinite(n) ? n : fallback;
};
export const visibility = (fd: FormData): Visibility => {
  const v = str(fd, "visibility");
  return v === "public" || v === "private" ? v : "inherit";
};
export function jsonArray<T = unknown>(fd: FormData, key: string): T[] {
  try {
    const v = JSON.parse(String(fd.get(key) ?? "[]"));
    return Array.isArray(v) ? v : [];
  } catch {
    return [];
  }
}
export function lines(fd: FormData, key: string): string[] {
  return String(fd.get(key) ?? "")
    .split(/[\n,]/)
    .map((s) => s.trim())
    .filter(Boolean);
}
export function slugify(s: string) {
  const base = s
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[^\p{L}\p{N}]+/gu, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60);
  return base || `item-${Date.now().toString(36)}`;
}
export function dbError(e: { message?: string } | null | undefined, fallback = "저장하지 못했습니다.") {
  return { error: e?.message ? `${fallback} (${e.message})` : fallback };
}
export const isUuid = (s: string) => /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(s);
