import { PageShell } from "@/components/PageShell";
import { ActionForm, Field, SubmitButton, VisibilityField } from "@/components/forms";
import { requireOwner } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import type { ManualCategory } from "@/lib/types";
import { deleteCategory, saveCategory } from "../actions";

export const metadata = { title: "카테고리 관리" };

function CategoryForm({ cat }: { cat?: ManualCategory }) {
  return (
    <div className="sheet px-6 py-6">
      <ActionForm action={saveCategory} resetOnSuccess={!cat} className="grid gap-4 sm:grid-cols-2">
        {cat && <input type="hidden" name="id" value={cat.id} />}
        <Field label="이름 (영문 제목)">
          <input name="title" defaultValue={cat?.title} required className="input" />
        </Field>
        <Field label="부제 (한글)">
          <input name="subtitle" defaultValue={cat?.subtitle} className="input" />
        </Field>
        <Field label="주소용 이름(slug)" hint="비워두면 자동으로 만들어집니다.">
          <input name="slug" defaultValue={cat?.slug} className="input" />
        </Field>
        <Field label="순서">
          <input name="sort_order" type="number" defaultValue={cat?.sort_order ?? 0} className="input" />
        </Field>
        <div className="sm:col-span-2">
          <VisibilityField value={cat?.visibility} />
        </div>
        <div className="flex justify-end sm:col-span-2">
          <SubmitButton>{cat ? "저장" : "카테고리 추가"}</SubmitButton>
        </div>
      </ActionForm>
      {cat && (
        <ActionForm action={deleteCategory} className="mt-2 text-right">
          <input type="hidden" name="id" value={cat.id} />
          <SubmitButton className="btn-quiet text-xs" pendingText="지우는 중…">
            이 카테고리 지우기
          </SubmitButton>
        </ActionForm>
      )}
    </div>
  );
}

export default async function CategoriesPage() {
  await requireOwner("/manual/categories");
  const supabase = await createClient();
  const { data } = await supabase.from("manual_categories").select("*").order("sort_order");
  return (
    <PageShell eyebrow="Life Manual" title="카테고리 관리" back={{ href: "/manual", label: "Life Manual" }} width="max-w-3xl">
      <div className="space-y-6">
        {((data ?? []) as ManualCategory[]).map((cat) => (
          <CategoryForm key={cat.id} cat={cat} />
        ))}
        <h2 className="pt-6 text-2xl">새 카테고리</h2>
        <CategoryForm />
      </div>
    </PageShell>
  );
}
