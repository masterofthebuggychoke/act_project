import { notFound } from "next/navigation";
import { PageShell } from "@/components/PageShell";
import { ActionForm, Field, SubmitButton, VisibilityField } from "@/components/forms";
import { requireOwner } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import type { ManualCategory, ManualEntry } from "@/lib/types";
import { saveManualEntry } from "../../actions";

export default async function EditManual({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ c?: string }>;
}) {
  const { id } = await params;
  const { c } = await searchParams;
  await requireOwner(`/manual/edit/${id}`);
  const supabase = await createClient();
  const { data: cats } = await supabase.from("manual_categories").select("*").order("sort_order");
  const categories = (cats ?? []) as ManualCategory[];
  let entry: Partial<ManualEntry> = { category_id: c ?? categories[0]?.id, visibility: "inherit" };
  if (id !== "new") {
    const { data } = await supabase.from("manual_entries").select("*").eq("id", id).maybeSingle();
    if (!data) notFound();
    entry = data;
  } else {
    const { count } = await supabase
      .from("manual_entries")
      .select("id", { count: "exact", head: true })
      .eq("category_id", entry.category_id ?? "");
    entry.sort_order = (count ?? 0) + 1;
  }
  return (
    <PageShell eyebrow="Life Manual" title={id === "new" ? "새 행동강령" : "고쳐 쓰기"} back={{ href: "/manual", label: "Life Manual" }}>
      <ActionForm action={saveManualEntry} className="sheet mx-auto max-w-3xl space-y-6 px-6 py-10 sm:px-12">
        {entry.id && <input type="hidden" name="id" value={entry.id} />}
        <div className="grid gap-6 sm:grid-cols-[1fr_8rem]">
          <Field label="카테고리">
            <select name="category_id" defaultValue={entry.category_id} className="input" required>
              {categories.map((cat) => (
                <option key={cat.id} value={cat.id}>
                  {cat.title} — {cat.subtitle}
                </option>
              ))}
            </select>
          </Field>
          <Field label="번호(순서)">
            <input name="sort_order" type="number" defaultValue={entry.sort_order ?? 0} className="input" />
          </Field>
        </div>
        <Field label="제목">
          <input name="title" defaultValue={entry.title} required className="input font-myeongjo text-lg" />
        </Field>
        <Field label="본문" hint="내 말투 그대로 적어두세요. 빈 줄로 문단이 나뉩니다.">
          <textarea name="body" defaultValue={entry.body} rows={14} className="input sheet-lined font-myeongjo" />
        </Field>
        <VisibilityField value={entry.visibility} />
        <div className="flex justify-end">
          <SubmitButton>간직하기</SubmitButton>
        </div>
      </ActionForm>
    </PageShell>
  );
}
