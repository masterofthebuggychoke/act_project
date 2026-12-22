import { notFound } from "next/navigation";
import { PageShell } from "@/components/PageShell";
import { ActionForm, Field, SubmitButton, VisibilityField } from "@/components/forms";
import { requireOwner } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import type { CompassEntry } from "@/lib/types";
import { COMPASS_SECTIONS } from "../../sections";
import { saveCompass } from "../../actions";

export default async function EditCompass({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ section?: string }>;
}) {
  const { id } = await params;
  const { section } = await searchParams;
  await requireOwner(`/compass/edit/${id}`);
  let entry: Partial<CompassEntry> = { section: section ?? "turning-points", visibility: "inherit", sort_order: 0 };
  if (id !== "new") {
    const supabase = await createClient();
    const { data } = await supabase.from("compass_entries").select("*").eq("id", id).maybeSingle();
    if (!data) notFound();
    entry = data;
  }
  return (
    <PageShell eyebrow="Life Compass" title={id === "new" ? "새 글 쓰기" : "고쳐 쓰기"} back={{ href: "/compass", label: "Life Compass" }}>
      <ActionForm action={saveCompass} className="sheet mx-auto max-w-3xl space-y-6 px-6 py-10 sm:px-12">
        {entry.id && <input type="hidden" name="id" value={entry.id} />}
        <div className="grid gap-6 sm:grid-cols-2">
          <Field label="어느 장에 적을까요">
            <select name="section" defaultValue={entry.section} className="input">
              {COMPASS_SECTIONS.map((s) => (
                <option key={s.key} value={s.key}>
                  {s.ko}
                </option>
              ))}
            </select>
          </Field>
          <Field label="순서" hint="같은 장 안에서 작은 숫자가 먼저 나옵니다.">
            <input name="sort_order" type="number" defaultValue={entry.sort_order ?? 0} className="input" />
          </Field>
        </div>
        <Field label="제목 (선택)">
          <input name="title" defaultValue={entry.title} className="input font-myeongjo text-lg" />
        </Field>
        <Field label="본문" hint="빈 줄로 문단이 나뉩니다. 고쳐 쓰면 이전 글은 ‘지나온 생각들’에 날짜와 함께 남습니다.">
          <textarea
            name="body"
            defaultValue={entry.body}
            rows={16}
            required
            className="input sheet-lined font-myeongjo text-[1.05rem]"
          />
        </Field>
        <VisibilityField value={entry.visibility} />
        <div className="flex justify-end">
          <SubmitButton>간직하기</SubmitButton>
        </div>
      </ActionForm>
    </PageShell>
  );
}
