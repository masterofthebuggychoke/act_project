import Link from "next/link";
import { PageShell } from "@/components/PageShell";
import { LockedPage } from "@/components/LockedPage";
import { EmptyState } from "@/components/EmptyState";
import { getViewer } from "@/lib/auth";
import { getSettings } from "@/lib/settings";
import { createClient } from "@/lib/supabase/server";
import { formatDate } from "@/lib/dates";
import type { Memory } from "@/lib/types";
import { withMedia } from "../data";

export const metadata = { title: "Album · Nostalgia" };

export default async function AlbumPage({ searchParams }: { searchParams: Promise<{ c?: string; marked?: string }> }) {
  const { c, marked } = await searchParams;
  const [viewer, settings, supabase] = await Promise.all([getViewer(), getSettings(), createClient()]);
  const { data } = await supabase.from("memories").select("*").order("memory_date", { ascending: false, nullsFirst: false });
  const all = (data ?? []) as Memory[];
  if (!viewer.isOwner && !settings.visibility.nostalgia && all.length === 0) return <LockedPage title="Nostalgia" />;
  const categories = [...new Set(all.map((m) => m.category))];
  const list = all.filter((m) => (!c || m.category === c) && (!marked || m.bookmarked));
  const views = await withMedia(supabase, list.map((m) => ({ ...m, photos: m.photos.slice(0, 1), video_path: null })));

  const chip = (href: string, label: string, active: boolean) => (
    <Link
      key={href}
      href={href}
      className={`rounded-full border px-3 py-1 ${active ? "border-ink bg-ink text-paper" : "border-tan/70 text-sepia hover:border-sepia"}`}
    >
      {label}
    </Link>
  );

  return (
    <PageShell eyebrow="Nostalgia" title="추억 앨범" back={{ href: "/recovery/nostalgia", label: "Nostalgia" }} width="max-w-6xl">
      <div className="mb-10 flex flex-wrap gap-2 text-sm">
        {chip("/recovery/nostalgia/album", "모두", !c && !marked)}
        {categories.map((cat) => chip(`/recovery/nostalgia/album?c=${encodeURIComponent(cat)}`, cat, c === cat))}
        {chip("/recovery/nostalgia/album?marked=1", "❦ 책갈피", Boolean(marked))}
      </div>
      {views.length === 0 ? (
        <EmptyState title="여기엔 아직 사진이 없어요" />
      ) : (
        <ul className="grid grid-cols-2 gap-x-6 gap-y-10 sm:grid-cols-3 lg:grid-cols-4">
          {views.map((m, i) => (
            <li key={m.id} className={i % 3 === 0 ? "-rotate-2" : i % 3 === 1 ? "rotate-1" : "-rotate-[0.5deg]"}>
              <Link href={`/recovery/nostalgia/${m.id}`} className="polaroid relative block !pb-4 transition hover:-translate-y-1 hover:rotate-0">
                {m.bookmarked && <span className="ribbon !right-3 !h-8 !w-4" />}
                {m.photoUrls[0] ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={m.photoUrls[0]} alt="" className="aspect-square w-full object-cover" />
                ) : (
                  <div className="aspect-square bg-parchment/70" />
                )}
                <p className="mt-3 truncate text-center font-hand text-xl">{m.title}</p>
                <p className="text-center text-xs text-tan">{formatDate(m.memory_date) || m.category}</p>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </PageShell>
  );
}
