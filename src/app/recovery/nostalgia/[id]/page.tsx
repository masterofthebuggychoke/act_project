import Link from "next/link";
import { notFound } from "next/navigation";
import { PageShell } from "@/components/PageShell";
import { MemoryCard } from "@/components/MemoryCard";
import { InlineAction } from "@/components/forms";
import { getViewer } from "@/lib/auth";
import { isUuid } from "@/lib/form";
import { createClient } from "@/lib/supabase/server";
import type { Memory } from "@/lib/types";
import { withMedia } from "../data";
import { deleteMemory, toggleMemoryBookmark } from "../actions";

export default async function MemoryPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!isUuid(id)) notFound();
  const [viewer, supabase] = await Promise.all([getViewer(), createClient()]);
  const { data } = await supabase.from("memories").select("*").eq("id", id).maybeSingle();
  if (!data) notFound();
  const [m] = await withMedia(supabase, [data as Memory]);
  return (
    <PageShell eyebrow="Nostalgia" title={m.title} back={{ href: "/recovery/nostalgia/album", label: "추억 앨범" }} width="max-w-5xl">
      <MemoryCard
        m={m}
        footer={
          viewer.isOwner && (
            <>
              <InlineAction action={toggleMemoryBookmark} fields={{ id: m.id, value: m.bookmarked ? "0" : "1" }}>
                {m.bookmarked ? "책갈피 빼기" : "❦ 책갈피 꽂기"}
              </InlineAction>
              <Link href={`/recovery/nostalgia/edit/${m.id}`} className="btn-quiet">
                고쳐 쓰기
              </Link>
              <Link href={`/admin/history?table=memories&row=${m.id}`} className="btn-quiet">
                수정 이력
              </Link>
              <InlineAction action={deleteMemory} fields={{ id: m.id }} confirm="이 추억과 사진을 지울까요? 되돌릴 수 없어요.">
                지우기
              </InlineAction>
            </>
          )
        }
      />
    </PageShell>
  );
}
