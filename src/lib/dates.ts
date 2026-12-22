/** All "calendar dates" are YYYY-MM-DD strings interpreted in an IANA time zone. */

export function todayIn(tz: string): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone: tz, year: "numeric", month: "2-digit", day: "2-digit" }).format(
    new Date(),
  );
}

function tzOffsetMs(instant: number, tz: string): number {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: tz,
    hourCycle: "h23",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  }).formatToParts(new Date(instant));
  const get = (t: string) => Number(parts.find((p) => p.type === t)?.value);
  const asUtc = Date.UTC(get("year"), get("month") - 1, get("day"), get("hour"), get("minute"), get("second"));
  return asUtc - instant;
}

/** Midnight at the start of `date` in `tz`, as an absolute ISO instant. DST-safe. */
export function startOfDayInZone(date: string, tz: string): string {
  const [y, m, d] = date.split("-").map(Number);
  const wall = Date.UTC(y, m - 1, d, 0, 0, 0);
  let instant = wall - tzOffsetMs(wall, tz);
  instant = wall - tzOffsetMs(instant, tz);
  return new Date(instant).toISOString();
}

export function addMonths(date: string, months: number): string {
  const [y, m, d] = date.split("-").map(Number);
  const target = new Date(Date.UTC(y, m - 1 + months, 1));
  const lastDay = new Date(Date.UTC(target.getUTCFullYear(), target.getUTCMonth() + 1, 0)).getUTCDate();
  target.setUTCDate(Math.min(d, lastDay));
  return target.toISOString().slice(0, 10);
}

export function isValidDate(s: string): boolean {
  return /^\d{4}-\d{2}-\d{2}$/.test(s) && !Number.isNaN(Date.parse(s + "T00:00:00Z"));
}

/** "2026. 12. 22." */
export function formatDate(value: string | null | undefined, tz = "Asia/Seoul"): string {
  if (!value) return "";
  if (/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    const [y, m, d] = value.split("-");
    return `${y}. ${Number(m)}. ${Number(d)}.`;
  }
  return new Intl.DateTimeFormat("ko-KR", { timeZone: tz, year: "numeric", month: "numeric", day: "numeric" }).format(
    new Date(value),
  );
}

export function formatDateTime(value: string | null | undefined, tz = "Asia/Seoul"): string {
  if (!value) return "";
  return new Intl.DateTimeFormat("ko-KR", {
    timeZone: tz,
    year: "numeric",
    month: "numeric",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(value));
}

/** Human description of the time left until `openOn` (calendar date), from today in `tz`. */
export function timeUntil(openOn: string, tz: string): { days: number; label: string } {
  const today = todayIn(tz);
  const days = Math.round((Date.parse(openOn + "T00:00:00Z") - Date.parse(today + "T00:00:00Z")) / 86_400_000);
  if (days <= 0) return { days: 0, label: "오늘 열 수 있어요" };
  const [ty, tm, td] = today.split("-").map(Number);
  const [oy, om, od] = openOn.split("-").map(Number);
  let months = (oy - ty) * 12 + (om - tm) - (od < td ? 1 : 0);
  const years = Math.floor(months / 12);
  months %= 12;
  const parts: string[] = [];
  if (years) parts.push(`${years}년`);
  if (months) parts.push(`${months}개월`);
  if (!years && !months) parts.push(`${days}일`);
  return { days, label: `${parts.join(" ")} 남음 · D-${days}` };
}
