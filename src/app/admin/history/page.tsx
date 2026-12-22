import Link from "next/link";
import { PageShell } from "@/components/PageShell";
import { requireOwner } from "@/lib/auth";
import { getSettings } from "@/lib/settings";
import { createClient } from "@/lib/supabase/server";
import { formatDateTime } from "@/lib/dates";

export const metadata = { title: "수정 이력" };
export const dynamic = "force-dynamic";

const TABLE_LABELS: Record<string, string> = {
  compass_entries: "Life Compass",
  manual_entries: "Life Manual",
  manual_categories: "Manual 카테고리",
  cv_profile: "CV 프로필",
  cv_items: "CV 항목",
  projects: "프로젝트",
  memories: "Nostalgia",
  site_settings: "사이트 설정",
};
const ACTION_LABELS: Record<string, string> = { create: "작성", update: "수정", delete: "삭제" };
const HIDDEN = new Set(["id", "created_at", "updated_at", "category_id"]);

function describe(snapshot: Record<string, unknown>) {
  return String(snapshot.title ?? snapshot.site_title ?? snapshot.section ?? "").slice(0, 80) || "(제목 없음)";
}

export default async function HistoryPage({
  searchParams,
}: {
  searchParams: Promise<{ table?: string; row?: string; page?: string }>;
}) {
  await requireOwner("/admin/history");
  const { table, row, page = "1" } = await searchParams;
  const pageNo = Math.max(1, Number(page) || 1);
  const size = 40;
  const [settings, supabase] = await Promise.all([getSettings(), createClient()]);
  let q = supabase
    .from("content_revisions")
    .select("*")
    .order("changed_at", { ascending: false })
    .range((pageNo - 1) * size, pageNo * size - 1);
  if (table) q = q.eq("table_name", table);
  if (row) q = q.eq("row_id", row);
  const { data } = await q;
  const revisions = data ?? [];
  const qs = (p: Record<string, string | undefined>) =>
    "?" + new URLSearchParams(Object.entries({ table, row, ...p }).filter(([, v]) => v) as [string, string][]).toString();

  return (
    <PageShell eyebrow="Keeper's desk" title="수정 이력" back={{ href: "/admin", label: "관리" }} width="max-w-4xl">
      <div className="mb-8 flex flex-wrap gap-2 text-sm">
        <Link href="/admin/history" className={`chip ${!table ? "!border-ink !text-ink" : ""}`}>
          전체
        </Link>
        {Object.entries(TABLE_LABELS).map(([k, v]) => (
          <Link key={k} href={`/admin/history?table=${k}`} className={`chip ${table === k && !row ? "!border-ink !text-ink" : ""}`}>
            {v}
          </Link>
        ))}
      </div>
      {row && <p className="mb-6 text-sm text-sepia">한 항목의 이력만 보고 있어요. <Link href={`/admin/history?table=${table}`} className="underline">모두 보기</Link></p>}
      {revisions.length === 0 ? (
        <p className="text-sepia">이력이 없어요.</p>
      ) : (
        <ol className="space-y-3">
          {revisions.map((r) => (
            <li key={r.id}>
              <details className="sheet px-5 py-3">
                <summary className="flex cursor-pointer flex-wrap items-baseline gap-x-3 gap-y-1">
                  <span className="text-xs text-tan">{formatDateTime(r.changed_at, settings.timezone)}</span>
                  <span className="chip">{TABLE_LABELS[r.table_name] ?? r.table_name}</span>
                  <span className={`text-xs ${r.action === "delete" ? "text-wax" : "text-sepia"}`}>{ACTION_LABELS[r.action]}</span>
                  <span className="font-myeongjo">{describe(r.snapshot)}</span>
                  {!row && (
                    <Link href={`/admin/history?table=${r.table_name}&row=${r.row_id}`} className="btn-quiet ml-auto text-xs">
                      이 항목의 이력
                    </Link>
                  )}
                </summary>
                <dl className="mt-4 space-y-3 text-sm">
                  {Object.entries(r.snapshot as Record<string, unknown>)
                    .filter(([k, v]) => !HIDDEN.has(k) && v !== null && v !== "" && !(Array.isArray(v) && !v.length))
                    .map(([k, v]) => (
                      <div key={k}>
                        <dt className="text-xs text-tan">{k}</dt>
                        <dd className="whitespace-pre-wrap">{typeof v === "string" ? v : JSON.stringify(v, null, 1)}</dd>
                      </div>
                    ))}
                </dl>
              </details>
            </li>
          ))}
        </ol>
      )}
      <div className="mt-8 flex justify-between text-sm">
        {pageNo > 1 ? <Link href={qs({ page: String(pageNo - 1) })} className="btn-quiet">← 최근</Link> : <span />}
        {revisions.length === size && <Link href={qs({ page: String(pageNo + 1) })} className="btn-quiet">이전 →</Link>}
      </div>
    </PageShell>
  );
}
