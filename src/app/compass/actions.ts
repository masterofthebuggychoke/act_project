"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireOwner } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { dbError, int, str, text, visibility } from "@/lib/form";
import type { ActionResult } from "@/lib/types";

export async function saveCompass(_: ActionResult, fd: FormData): Promise<ActionResult> {
  await requireOwner("/compass");
  const supabase = await createClient();
  const id = str(fd, "id");
  const row = {
    section: str(fd, "section") || "turning-points",
    title: str(fd, "title"),
    body: text(fd, "body"),
    sort_order: int(fd, "sort_order"),
    visibility: visibility(fd),
  };
  if (!row.body.trim()) return { error: "본문을 적어주세요." };
  const { error } = id
    ? await supabase.from("compass_entries").update(row).eq("id", id)
    : await supabase.from("compass_entries").insert(row);
  if (error) return dbError(error);
  revalidatePath("/compass");
  redirect("/compass");
}

export async function archiveCompass(fd: FormData) {
  await requireOwner("/compass");
  const supabase = await createClient();
  const restore = str(fd, "restore") === "1";
  await supabase
    .from("compass_entries")
    .update({ archived_at: restore ? null : new Date().toISOString() })
    .eq("id", str(fd, "id"));
  revalidatePath("/compass");
  revalidatePath("/compass/history");
}

export async function deleteCompass(fd: FormData) {
  await requireOwner("/compass");
  const supabase = await createClient();
  await supabase.from("compass_entries").delete().eq("id", str(fd, "id"));
  revalidatePath("/compass");
  redirect("/compass/history");
}
