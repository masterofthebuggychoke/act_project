import Link from "next/link";
import { PageShell } from "@/components/PageShell";
import { Prose } from "@/components/Prose";
import { InlineAction } from "@/components/forms";
import { requireOwner } from "@/lib/auth";
import { getSettings } from "@/lib/settings";
import { createClient } from "@/lib/supabase/server";
import { formatDate, formatDateTime } from "@/lib/dates";
import type { CompassEntry } from "@/lib/types";
import { sectionLabel } from "../sections";
import { archiveCompass, deleteCompass } from "../actions";

export const metadata = { title: "지나온 생각들" };

export default async function CompassHistory() {
  await requireOwner("/compass/history");
  const [settings, supabase] = await Promise.all([getSettings(), createClient()]);
  const tz = settings.timezone;
  const [{ data: archived }, { data: revisions }] = await Promise.all([
    supabase.from("compass_entries").select("*").not("archived_at", "is", null).order("archived_at", { ascending: false }),
    supabase
      .from("content_revisions")
      .select("id, action, snapshot, changed_at")
      .eq("table_name", "compass_entries")
      .order("changed_at", { ascending: false })
      .limit(300),
  ]);

  // Only revisions where the words changed (not archive/restore toggles).
  const timeline = (revisions ?? []).filter((r, i, all) => {
    if (r.action !== "update") return true;
    const older = all.slice(i + 1).find((o) => o.snapshot.id === r.snapshot.id);
    return !older || older.snapshot.body !== r.snapshot.body || older.snapshot.title !== r.snapshot.title;
  });

  return (
    <PageShell
      eyebrow="Life Compass"
      title="지나온 생각들"
      subtitle="내 생각이 어떻게 변해왔는지. 고쳐 쓰기 전의 글과 보관한 글이 날짜와 함께 남아 있습니다."
      back={{ href: "/compass", label: "Life Compass" }}
    >
      {(archived as CompassEntry[] | null)?.length ? (
        <section className="mb-16">
          <h2 className="mb-6 text-2xl">보관한 방향</h2>
          <div className="space-y-6">
            {(archived as CompassEntry[]).map((e) => (
              <article key={e.id} className="sheet px-6 py-8 sm:px-10">
                <p className="eyebrow text-sm">
                  {sectionLabel(e.section).ko} · {formatDate(e.created_at, tz)} 작성 · {formatDate(e.archived_at, tz)} 보관
                </p>
                {e.title && <h3 className="mt-2 font-myeongjo text-xl">{e.title}</h3>}
                <Prose text={e.body} className="mt-4 text-ink/85" />
                <div className="mt-4 flex gap-4">
                  <InlineAction action={archiveCompass} fields={{ id: e.id, restore: "1" }} className="btn-quiet text-xs">
                    다시 꺼내기
                  </InlineAction>
                  <InlineAction
                    action={deleteCompass}
                    fields={{ id: e.id }}
                    confirm="완전히 지울까요? (수정 이력에는 마지막 내용이 남습니다)"
                    className="btn-quiet text-xs"
                  >
                    지우기
                  </InlineAction>
                </div>
              </article>
            ))}
          </div>
        </section>
      ) : null}

      <section>
        <h2 className="mb-6 text-2xl">날짜별 기록</h2>
        {timeline.length === 0 ? (
          <p className="text-sepia">
            아직 기록이 없어요. <Link href="/compass/edit/new" className="underline">첫 글을 써보세요.</Link>
          </p>
        ) : (
          <ol className="relative space-y-8 border-l border-tan/60 pl-6">
            {timeline.map((r) => (
              <li key={r.id} className="relative">
                <span className="absolute -left-[1.85rem] top-2 h-3 w-3 rounded-full border border-sepia bg-paper" />
                <p className="text-sm text-sepia">
                  {formatDateTime(r.changed_at, tz)} ·{" "}
                  {r.action === "create" ? "처음 씀" : r.action === "delete" ? "지움" : "고쳐 씀"} ·{" "}
                  {sectionLabel(r.snapshot.section).ko}
                </p>
                <details className="sheet mt-2 px-5 py-4">
                  <summary className="cursor-pointer font-myeongjo">{r.snapshot.title || r.snapshot.body.slice(0, 40) + "…"}</summary>
                  <Prose text={r.snapshot.body} className="mt-4 text-ink/85" />
                </details>
              </li>
            ))}
          </ol>
        )}
      </section>
    </PageShell>
  );
}
