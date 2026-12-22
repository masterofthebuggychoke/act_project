import Link from "next/link";
import { PageShell } from "@/components/PageShell";
import { LockedPage } from "@/components/LockedPage";
import { EmptyState } from "@/components/EmptyState";
import { NostalgiaDraw } from "@/components/NostalgiaDraw";
import { getViewer } from "@/lib/auth";
import { getSettings } from "@/lib/settings";
import { createClient } from "@/lib/supabase/server";
import type { Memory } from "@/lib/types";
import { withMedia } from "./data";

export const metadata = { title: "Nostalgia" };

export default async function NostalgiaPage() {
  const [viewer, settings, supabase] = await Promise.all([getViewer(), getSettings(), createClient()]);
  const { data } = await supabase.from("memories").select("*").order("memory_date", { ascending: false, nullsFirst: false });
  const memories = (data ?? []) as Memory[];
  if (!viewer.isOwner && !settings.visibility.nostalgia && memories.length === 0) return <LockedPage title="Nostalgia" />;
  const views = await withMedia(supabase, memories);

  return (
    <PageShell
      eyebrow="From my past self"
      title="Nostalgia"
      back={{ href: "/recovery", label: "Recovery Corner" }}
      subtitle={<p className="font-myeongjo">과거의 나로부터. 상자 속 추억 하나를 꺼내 보세요.</p>}
      actions={
        <>
          <Link href="/recovery/nostalgia/album" className="btn-ghost">
            앨범 전체 보기
          </Link>
          {viewer.isOwner && (
            <Link href="/recovery/nostalgia/edit/new" className="btn">
              새 추억 담기
            </Link>
          )}
        </>
      }
      width="max-w-5xl"
    >
      {views.length === 0 ? (
        <EmptyState title="추억 상자가 아직 비어 있어요">
          {viewer.isOwner ? (
            <>
              <p>행복했던 순간 하나를 떠올려 보세요. 사진 한 장, 짧은 한 줄이면 충분해요.</p>
              <Link href="/recovery/nostalgia/edit/new" className="btn mt-6">
                첫 번째 추억 담기
              </Link>
            </>
          ) : (
            <p>아직 담긴 추억이 없어요.</p>
          )}
        </EmptyState>
      ) : (
        <NostalgiaDraw memories={views} owner={viewer.isOwner} />
      )}
    </PageShell>
  );
}
