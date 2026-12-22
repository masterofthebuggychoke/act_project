"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireOwner } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { dbError, int, slugify, str, text, visibility } from "@/lib/form";
import type { ActionResult } from "@/lib/types";

export async function saveManualEntry(_: ActionResult, fd: FormData): Promise<ActionResult> {
  await requireOwner("/manual");
  const supabase = await createClient();
  const id = str(fd, "id");
  const row = {
    category_id: str(fd, "category_id"),
    title: str(fd, "title"),
    body: text(fd, "body"),
    sort_order: int(fd, "sort_order"),
    visibility: visibility(fd),
  };
  if (!row.title) return { error: "제목을 적어주세요." };
  if (!row.category_id) return { error: "카테고리를 골라주세요." };
  const { data: cat } = await supabase.from("manual_categories").select("slug").eq("id", row.category_id).single();
  const { error } = id
    ? await supabase.from("manual_entries").update(row).eq("id", id)
    : await supabase.from("manual_entries").insert(row);
  if (error) return dbError(error);
  revalidatePath("/manual");
  redirect(`/manual?c=${cat?.slug ?? ""}`);
}

export async function toggleBookmark(fd: FormData) {
  await requireOwner("/manual");
  const supabase = await createClient();
  await supabase.from("manual_entries").update({ bookmarked: str(fd, "value") === "1" }).eq("id", str(fd, "id"));
  revalidatePath("/manual");
}

export async function deleteManualEntry(fd: FormData) {
  await requireOwner("/manual");
  const supabase = await createClient();
  await supabase.from("manual_entries").delete().eq("id", str(fd, "id"));
  revalidatePath("/manual");
}

export async function saveCategory(_: ActionResult, fd: FormData): Promise<ActionResult> {
  await requireOwner("/manual/categories");
  const supabase = await createClient();
  const id = str(fd, "id");
  const title = str(fd, "title");
  if (!title) return { error: "카테고리 이름을 적어주세요." };
  const row = {
    title,
    subtitle: str(fd, "subtitle"),
    slug: str(fd, "slug") || slugify(title),
    sort_order: int(fd, "sort_order"),
    visibility: visibility(fd),
  };
  const { error } = id
    ? await supabase.from("manual_categories").update(row).eq("id", id)
    : await supabase.from("manual_categories").insert(row);
  if (error) return dbError(error, error.code === "23505" ? "같은 주소(slug)의 카테고리가 이미 있어요." : undefined);
  revalidatePath("/manual");
  revalidatePath("/manual/categories");
  return { ok: true, message: "저장했어요." };
}

export async function deleteCategory(_: ActionResult, fd: FormData): Promise<ActionResult> {
  await requireOwner("/manual/categories");
  const supabase = await createClient();
  const { error } = await supabase.from("manual_categories").delete().eq("id", str(fd, "id"));
  if (error)
    return {
      error:
        error.code === "23503"
          ? "이 카테고리에 항목이 남아 있어 지울 수 없어요. 항목을 먼저 옮기거나 지워주세요."
          : `지우지 못했어요. (${error.message})`,
    };
  revalidatePath("/manual");
  revalidatePath("/manual/categories");
  return { ok: true };
}
