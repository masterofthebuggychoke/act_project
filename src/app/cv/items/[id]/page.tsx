import { notFound } from "next/navigation";
import { PageShell } from "@/components/PageShell";
import { ActionForm, Field, InlineAction, SubmitButton, VisibilityField } from "@/components/forms";
import { requireOwner } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import type { CvItem, CvSection } from "@/lib/types";
import { CV_SECTIONS } from "../../sections";
import { deleteCvItem, saveCvItem } from "../../actions";

export default async function EditCvItem({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ section?: string }>;
}) {
  const { id } = await params;
  const { section } = await searchParams;
  await requireOwner(`/cv/items/${id}`);
  let item: Partial<CvItem> = { section: (section as CvSection) ?? "education", visibility: "inherit", sort_order: 0 };
  if (id !== "new") {
    const supabase = await createClient();
    const { data } = await supabase.from("cv_items").select("*").eq("id", id).maybeSingle();
    if (!data) notFound();
    item = data;
  }
  const meta = CV_SECTIONS[item.section as CvSection] ?? CV_SECTIONS.education;
  return (
    <PageShell eyebrow="My CV" title={id === "new" ? "항목 추가" : "항목 편집"} back={{ href: "/cv", label: "My CV" }} width="max-w-3xl">
      <ActionForm action={saveCvItem} className="sheet space-y-6 px-6 py-10 sm:px-12">
        {item.id && <input type="hidden" name="id" value={item.id} />}
        <Field label="섹션">
          <select name="section" defaultValue={item.section} className="input">
            {Object.entries(CV_SECTIONS).map(([k, v]) => (
              <option key={k} value={k}>
                {v.title} — {v.ko}
              </option>
            ))}
          </select>
        </Field>
        <Field label="제목">
          <input name="title" defaultValue={item.title} required className="input" />
        </Field>
        <div className="grid gap-6 sm:grid-cols-2">
          <Field label={meta.fields.org}>
            <input name="organization" defaultValue={item.organization} className="input" />
          </Field>
          <Field label={meta.fields.period}>
            <input name="period" defaultValue={item.period} className="input" placeholder="2023.03 – 현재" />
          </Field>
        </div>
        <Field label="설명">
          <textarea name="description" defaultValue={item.description} rows={5} className="input" />
        </Field>
        <div className="grid gap-6 sm:grid-cols-[1fr_8rem]">
          <Field label="링크 (선택)">
            <input name="url" type="url" defaultValue={item.url} className="input" placeholder="https://" />
          </Field>
          <Field label="순서">
            <input name="sort_order" type="number" defaultValue={item.sort_order} className="input" />
          </Field>
        </div>
        <VisibilityField value={item.visibility} />
        <div className="flex justify-end">
          <SubmitButton>저장</SubmitButton>
        </div>
      </ActionForm>
      {item.id && (
        <div className="mt-4 text-right">
          <InlineAction action={deleteCvItem} fields={{ id: item.id }} confirm="이 항목을 지울까요?">
            이 항목 지우기
          </InlineAction>
        </div>
      )}
    </PageShell>
  );
}
