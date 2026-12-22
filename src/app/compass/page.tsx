import Link from "next/link";
import { PageShell } from "@/components/PageShell";
import { Prose } from "@/components/Prose";
import { LockedPage } from "@/components/LockedPage";
import { InlineAction } from "@/components/forms";
import { getViewer } from "@/lib/auth";
import { getSettings } from "@/lib/settings";
import { createClient } from "@/lib/supabase/server";
import { formatDate } from "@/lib/dates";
import type { CompassEntry } from "@/lib/types";
import { COMPASS_SECTIONS } from "./sections";
import { archiveCompass } from "./actions";

export const metadata = { title: "Life Compass" };

export default async function CompassPage() {
  const [viewer, settings, supabase] = await Promise.all([getViewer(), getSettings(), createClient()]);
  const { data } = await supabase
    .from("compass_entries")
    .select("*")
    .is("archived_at", null)
    .order("sort_order")
    .order("created_at");
  const entries = (data ?? []) as CompassEntry[];
  if (!viewer.isOwner && !settings.visibility.compass && entries.length === 0) return <LockedPage title="Life Compass" />;

  const tz = settings.timezone;
  const known = new Set<string>(COMPASS_SECTIONS.map((s) => s.key));
  const sections = [
    ...COMPASS_SECTIONS,
    ...[...new Set(entries.map((e) => e.section).filter((k) => !known.has(k)))].map((k) => ({ key: k, en: k, ko: "" })),
  ];

  return (
    <PageShell
      eyebrow="Chapter I"
      title="Life Compass"
      subtitle={
        <>
          <p className="font-myeongjo">나의 삶에 대한 방향성</p>
          <p className="mt-2 text-sm">어디로 걸어가고 싶은지, 어떤 사람이 되고 싶은지에 대한 나의 선언.</p>
        </>
      }
      actions={
        viewer.isOwner && (
          <>
            <Link href="/compass/history" className="btn-ghost">
              지나온 생각들
            </Link>
            <Link href="/compass/edit/new" className="btn">
              새 글 쓰기
            </Link>
          </>
        )
      }
    >
      <article className="sheet mx-auto max-w-3xl px-6 py-12 sm:px-16 sm:py-16">
        {sections.map((section, idx) => {
          const items = entries.filter((e) => e.section === section.key);
          if (!items.length && !viewer.isOwner) return null;
          return (
            <section key={section.key} className={idx ? "stitch mt-14 pt-14" : ""}>
              <p className="eyebrow text-sm">{section.en}</p>
              <h2 className="mt-1 font-myeongjo text-2xl">{section.ko || section.en}</h2>
              {items.length === 0 ? (
                <p className="mt-6 font-hand text-2xl text-tan">
                  아직 비어 있는 페이지.{" "}
                  <Link href={`/compass/edit/new?section=${section.key}`} className="underline hover:text-sepia">
                    여기에 적어보기
                  </Link>
                </p>
              ) : (
                items.map((e) => (
                  <div key={e.id} className="mt-8">
                    {e.title && <h3 className="mb-4 font-myeongjo text-xl text-ink/90">{e.title}</h3>}
                    <Prose text={e.body} className="text-[1.05rem] leading-[2]" />
                    <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-tan">
                      <span>{formatDate(e.updated_at, tz)}에 마지막으로 고쳐 씀</span>
                      {viewer.isOwner && (
                        <>
                          <Link href={`/compass/edit/${e.id}`} className="btn-quiet text-xs">
                            고쳐 쓰기
                          </Link>
                          <InlineAction
                            action={archiveCompass}
                            fields={{ id: e.id }}
                            confirm="이 글을 ‘지나온 생각들’로 옮길까요? 삭제되지 않고 보관됩니다."
                            className="btn-quiet text-xs"
                          >
                            보관하기
                          </InlineAction>
                        </>
                      )}
                    </div>
                  </div>
                ))
              )}
            </section>
          );
        })}
        {!entries.length && !viewer.isOwner && <p className="text-center text-sepia">아직 적힌 글이 없어요.</p>}
      </article>
    </PageShell>
  );
}
