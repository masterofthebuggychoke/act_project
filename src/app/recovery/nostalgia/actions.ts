"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireOwner } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { dbError, isUuid, jsonArray, str, text, visibility } from "@/lib/form";
import type { ActionResult } from "@/lib/types";

export async function saveMemory(_: ActionResult, fd: FormData): Promise<ActionResult> {
  await requireOwner("/recovery/nostalgia");
  const supabase = await createClient();
  const id = str(fd, "id");
  if (!isUuid(id)) return { error: "잘못된 요청이에요." };
  const isNew = str(fd, "is_new") === "1";
  const photos = jsonArray<string>(fd, "photos").filter((p) => p.startsWith(`memories/${id}/`));
  const video = jsonArray<string>(fd, "video").filter((p) => p.startsWith(`memories/${id}/`))[0] ?? null;
  const date = str(fd, "memory_date");
  const row = {
    id,
    title: str(fd, "title"),
    memory_date: date || null,
    place: str(fd, "place"),
    category: str(fd, "category") || "Everyday Life",
    situation: text(fd, "situation"),
    feelings: text(fd, "feelings"),
    why_precious: text(fd, "why_precious"),
    music_url: str(fd, "music_url"),
    photos,
    video_path: video,
    visibility: visibility(fd),
  };
  if (!row.title) return { error: "추억에 이름을 붙여주세요." };

  let before: { photos: string[]; video_path: string | null } | null = null;
  if (!isNew) {
    const { data } = await supabase.from("memories").select("photos, video_path").eq("id", id).single();
    before = data;
  }
  const { error } = isNew
    ? await supabase.from("memories").insert(row)
    : await supabase.from("memories").update(row).eq("id", id);
  if (error) return dbError(error);
  if (before) {
    const removed = [...before.photos, ...(before.video_path ? [before.video_path] : [])].filter(
      (p) => !photos.includes(p) && p !== video,
    );
    if (removed.length) await supabase.storage.from("private-media").remove(removed);
  }
  revalidatePath("/recovery/nostalgia");
  redirect(`/recovery/nostalgia/${id}`);
}

export async function toggleMemoryBookmark(fd: FormData) {
  await requireOwner("/recovery/nostalgia");
  const supabase = await createClient();
  await supabase.from("memories").update({ bookmarked: str(fd, "value") === "1" }).eq("id", str(fd, "id"));
  revalidatePath("/recovery/nostalgia", "layout");
}

export async function deleteMemory(fd: FormData) {
  await requireOwner("/recovery/nostalgia");
  const supabase = await createClient();
  const id = str(fd, "id");
  const { data } = await supabase.from("memories").select("photos, video_path").eq("id", id).single();
  const { error } = await supabase.from("memories").delete().eq("id", id);
  if (!error && data) {
    const files = [...data.photos, ...(data.video_path ? [data.video_path] : [])];
    if (files.length) await supabase.storage.from("private-media").remove(files);
  }
  revalidatePath("/recovery/nostalgia", "layout");
  redirect("/recovery/nostalgia/album");
}
