import { notFound } from "next/navigation";
import { randomUUID } from "crypto";
import { PageShell } from "@/components/PageShell";
import { ActionForm, Field, SubmitButton, VisibilityField } from "@/components/forms";
import { MediaUploader } from "@/components/MediaUploader";
import { requireOwner } from "@/lib/auth";
import { isUuid } from "@/lib/form";
import { createClient } from "@/lib/supabase/server";
import { signedUrls } from "@/lib/storage";
import type { Memory } from "@/lib/types";
import { MEMORY_CATEGORIES } from "../../data";
import { saveMemory } from "../../actions";

export default async function EditMemory({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  await requireOwner(`/recovery/nostalgia/edit/${id}`);
  const supabase = await createClient();
  const isNew = id === "new";
  let m: Partial<Memory> = { id: randomUUID(), category: "Everyday Life", visibility: "inherit", photos: [] };
  let urls: Record<string, string> = {};
  if (!isNew) {
    if (!isUuid(id)) notFound();
    const { data } = await supabase.from("memories").select("*").eq("id", id).maybeSingle();
    if (!data) notFound();
    m = data;
    urls = await signedUrls(supabase, "private-media", [...(m.photos ?? []), ...(m.video_path ? [m.video_path] : [])]);
  }
  const { data: cats } = await supabase.from("memories").select("category");
  const categories = [...new Set([...MEMORY_CATEGORIES, ...((cats ?? []) as { category: string }[]).map((c) => c.category)])];
  const folder = `memories/${m.id}`;

  return (
    <PageShell
      eyebrow="Nostalgia"
      title={isNew ? "새 추억 담기" : "추억 고쳐 쓰기"}
      back={{ href: isNew ? "/recovery/nostalgia" : `/recovery/nostalgia/${m.id}`, label: "돌아가기" }}
      width="max-w-3xl"
    >
      <ActionForm action={saveMemory} className="sheet space-y-6 px-6 py-10 sm:px-12">
        <input type="hidden" name="id" value={m.id} />
        <input type="hidden" name="is_new" value={isNew ? "1" : "0"} />
        <Field label="추억의 이름">
          <input name="title" defaultValue={m.title} required className="input font-myeongjo text-lg" />
        </Field>
        <div className="grid gap-6 sm:grid-cols-3">
          <Field label="날짜">
            <input name="memory_date" type="date" defaultValue={m.memory_date ?? ""} className="input" />
          </Field>
          <Field label="장소">
            <input name="place" defaultValue={m.place} className="input" />
          </Field>
          <Field label="카테고리" hint="목록에 없으면 새로 적어도 돼요.">
            <input name="category" list="memory-cats" defaultValue={m.category} className="input" />
            <datalist id="memory-cats">
              {categories.map((c) => (
                <option key={c} value={c} />
              ))}
            </datalist>
          </Field>
        </div>
        <div>
          <span className="label">사진</span>
          <MediaUploader
            name="photos"
            bucket="private-media"
            folder={folder}
            initial={(m.photos ?? []).map((p) => ({ path: p, url: urls[p] ?? "" }))}
          />
        </div>
        <div>
          <span className="label">영상 (선택, 1개)</span>
          <MediaUploader
            name="video"
            bucket="private-media"
            folder={folder}
            accept="video/*"
            multiple={false}
            label="영상 올리기"
            initial={m.video_path ? [{ path: m.video_path, url: urls[m.video_path] ?? "" }] : []}
          />
        </div>
        <Field label="그때의 상황">
          <textarea name="situation" defaultValue={m.situation} rows={5} className="input sheet-lined font-myeongjo" />
        </Field>
        <Field label="그때 느꼈던 감정">
          <textarea name="feelings" defaultValue={m.feelings} rows={4} className="input sheet-lined font-myeongjo" />
        </Field>
        <Field label="이 추억이 소중한 이유">
          <textarea name="why_precious" defaultValue={m.why_precious} rows={3} className="input sheet-lined font-myeongjo" />
        </Field>
        <Field label="함께 떠오르는 음악 (링크)">
          <input name="music_url" type="url" defaultValue={m.music_url} placeholder="https://" className="input" />
        </Field>
        <VisibilityField value={m.visibility} />
        <div className="flex justify-end">
          <SubmitButton>상자에 담기</SubmitButton>
        </div>
      </ActionForm>
    </PageShell>
  );
}
