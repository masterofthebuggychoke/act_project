import Link from "next/link";
import { PageShell } from "@/components/PageShell";
import { Prose } from "@/components/Prose";
import { LockedPage } from "@/components/LockedPage";
import { EmptyState } from "@/components/EmptyState";
import { InlineAction } from "@/components/forms";
import { getViewer } from "@/lib/auth";
import { getSettings } from "@/lib/settings";
import { createClient } from "@/lib/supabase/server";
import { formatDate } from "@/lib/dates";
import type { ManualCategory, ManualEntry } from "@/lib/types";
import { deleteManualEntry, toggleBookmark } from "./actions";

export const metadata = { title: "Life Manual" };

const pad = (n: number) => String(n).padStart(2, "0");

export default async function ManualPage({ searchParams }: { searchParams: Promise<{ c?: string }> }) {
  const { c } = await searchParams;
  const [viewer, settings, supabase] = await Promise.all([getViewer(), getSettings(), createClient()]);
  const [{ data: cats }, { data: rows }] = await Promise.all([
    supabase.from("manual_categories").select("*").order("sort_order"),
    supabase.from("manual_entries").select("*").order("sort_order").order("created_at"),
  ]);
  const categories = (cats ?? []) as ManualCategory[];
  const all = (rows ?? []) as ManualEntry[];
  if (!viewer.isOwner && !settings.visibility.manual && all.length === 0) return <LockedPage title="Life Manual" />;

  const showBookmarks = c === "bookmarked";
  const current = showBookmarks ? null : categories.find((x) => x.slug === c) ?? categories[0];
  const entries = showBookmarks ? all.filter((e) => e.bookmarked) : all.filter((e) => e.category_id === current?.id);
  const chapterNo = current ? categories.indexOf(current) + 1 : 0;
  const catOf = (id: string) => categories.find((x) => x.id === id);
  const tz = settings.timezone;

  return (
    <PageShell
      eyebrow="Chapter II"
      title="Life Manual"
      width="max-w-6xl"
      subtitle={
        <>
          <p className="font-myeongjo">나의 삶에 대한 매뉴얼</p>
          <p className="mt-2 text-sm">실패와 시행착오, 고민 끝에 스스로 정한 행동강령.</p>
        </>
      }
      actions={
        viewer.isOwner && (
          <>
            <Link href="/manual/categories" className="btn-ghost">
              카테고리 관리
            </Link>
            <Link href={`/manual/edit/new${current ? `?c=${current.id}` : ""}`} className="btn">
              새 행동강령
            </Link>
          </>
        )
      }
    >
      {/* Bookmark tabs */}
      <nav aria-label="카테고리" className="-mb-px flex gap-1 overflow-x-auto px-2">
        {categories.map((cat, i) => {
          const active = cat.id === current?.id;
          return (
            <Link
              key={cat.id}
              href={`/manual?c=${cat.slug}`}
              aria-current={active ? "page" : undefined}
              className={`shrink-0 rounded-t-[4px] border border-b-0 px-4 pb-2 pt-3 text-sm transition ${
                active
                  ? "border-tan/50 bg-paper text-ink shadow-[0_-4px_10px_-8px_rgba(61,54,47,.5)]"
                  : "border-transparent bg-parchment/70 text-sepia hover:bg-parchment"
              }`}
            >
              <span className="font-serif italic text-tan">{pad(i + 1)}</span> <span className="font-serif text-base">{cat.title}</span>
              {cat.subtitle && <span className="ml-2 hidden font-myeongjo text-xs sm:inline">{cat.subtitle}</span>}
            </Link>
          );
        })}
        <Link
          href="/manual?c=bookmarked"
          className={`shrink-0 rounded-t-[4px] border border-b-0 px-4 pb-2 pt-3 text-sm ${
            showBookmarks ? "border-tan/50 bg-paper text-wax" : "border-transparent bg-parchment/70 text-sepia hover:bg-parchment"
          }`}
        >
          ❦ 책갈피
        </Link>
      </nav>

      <div className="sheet grid gap-10 px-6 py-10 sm:px-12 lg:grid-cols-[14rem_1fr] lg:py-14">
        {/* Table of contents */}
        <aside className="lg:sticky lg:top-6 lg:self-start">
          <p className="eyebrow text-sm">Contents</p>
          <ol className="mt-3 space-y-2 text-sm">
            {entries.map((e, i) => (
              <li key={e.id}>
                <a href={`#e-${e.id}`} className="flex gap-2 text-ink/80 hover:text-ink hover:underline">
                  <span className="font-serif italic text-tan">{pad(i + 1)}</span>
                  <span>{e.title}</span>
                  {e.bookmarked && <span className="text-wax">❦</span>}
                </a>
              </li>
            ))}
          </ol>
        </aside>

        <div className="min-w-0">
          {current && (
            <header className="mb-10 border-b border-tan/40 pb-6">
              <p className="eyebrow">Chapter {chapterNo}</p>
              <h2 className="text-3xl">
                {current.title} <span className="font-myeongjo text-xl text-sepia">— {current.subtitle}</span>
              </h2>
            </header>
          )}
          {showBookmarks && (
            <header className="mb-10 border-b border-tan/40 pb-6">
              <p className="eyebrow">Marked pages</p>
              <h2 className="text-3xl">책갈피 꽂아둔 강령</h2>
            </header>
          )}

          {entries.length === 0 ? (
            <EmptyState title={showBookmarks ? "아직 책갈피가 없어요" : "아직 비어 있는 장"}>
              {viewer.isOwner && !showBookmarks && (
                <Link href={`/manual/edit/new${current ? `?c=${current.id}` : ""}`} className="underline">
                  첫 행동강령 적기
                </Link>
              )}
            </EmptyState>
          ) : (
            <div className="space-y-16">
              {entries.map((e, i) => (
                <article key={e.id} id={`e-${e.id}`} className="relative scroll-mt-8">
                  {e.bookmarked && <span className="ribbon !-top-3 !right-0" aria-label="책갈피" />}
                  <p className="font-serif text-lg italic text-tan">
                    {pad(i + 1)}
                    {showBookmarks && <span className="ml-2 text-sm not-italic">· {catOf(e.category_id)?.title}</span>}
                  </p>
                  <h3 className="mt-1 pr-10 font-myeongjo text-2xl">{e.title}</h3>
                  <Prose text={e.body} className="mt-6 max-w-prose text-[1.05rem] leading-[2]" />
                  <footer className="mt-6 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-tan">
                    <span>마지막 수정 {formatDate(e.updated_at, tz)}</span>
                    {viewer.isOwner && (
                      <>
                        <InlineAction
                          action={toggleBookmark}
                          fields={{ id: e.id, value: e.bookmarked ? "0" : "1" }}
                          className="btn-quiet text-xs"
                        >
                          {e.bookmarked ? "책갈피 빼기" : "책갈피 꽂기"}
                        </InlineAction>
                        <Link href={`/manual/edit/${e.id}`} className="btn-quiet text-xs">
                          고쳐 쓰기
                        </Link>
                        <Link href={`/admin/history?table=manual_entries&row=${e.id}`} className="btn-quiet text-xs">
                          수정 이력
                        </Link>
                        <InlineAction
                          action={deleteManualEntry}
                          fields={{ id: e.id }}
                          confirm={`‘${e.title}’을(를) 지울까요? 수정 이력에는 마지막 내용이 남습니다.`}
                          className="btn-quiet text-xs"
                        >
                          지우기
                        </InlineAction>
                      </>
                    )}
                  </footer>
                </article>
              ))}
            </div>
          )}
        </div>
      </div>
    </PageShell>
  );
}
