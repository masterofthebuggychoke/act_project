"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireOwner } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { dbError, int, jsonArray, lines, slugify, str, text, visibility } from "@/lib/form";
import type { ActionResult, CvSection, MediaItem } from "@/lib/types";
import { isVideo } from "@/lib/storage";

const SECTIONS: CvSection[] = ["education", "research", "skills", "publications", "awards"];

export async function saveProfile(_: ActionResult, fd: FormData): Promise<ActionResult> {
  await requireOwner("/cv/edit");
  const supabase = await createClient();
  const { data: before } = await supabase.from("cv_profile").select("pdf_path").eq("id", 1).single();
  const pdf = jsonArray<string>(fd, "pdf")[0] ?? null;
  const contact: Record<string, string> = {};
  for (const k of ["email", "github", "linkedin", "scholar", "website", "location"]) {
    const v = str(fd, `contact_${k}`);
    if (v) contact[k] = v;
  }
  const { error } = await supabase
    .from("cv_profile")
    .update({
      about: text(fd, "about"),
      interests: lines(fd, "interests"),
      contact,
      pdf_path: pdf,
      pdf_name: pdf ? str(fd, "pdf_name") || "CV.pdf" : null,
      ...(pdf !== before?.pdf_path ? { pdf_updated_at: pdf ? new Date().toISOString() : null } : {}),
    })
    .eq("id", 1);
  if (error) return dbError(error);
  if (before?.pdf_path && before.pdf_path !== pdf) await supabase.storage.from("public-media").remove([before.pdf_path]);
  revalidatePath("/cv");
  redirect("/cv");
}

export async function saveCvItem(_: ActionResult, fd: FormData): Promise<ActionResult> {
  await requireOwner("/cv");
  const supabase = await createClient();
  const id = str(fd, "id");
  const section = str(fd, "section") as CvSection;
  if (!SECTIONS.includes(section)) return { error: "섹션을 골라주세요." };
  const row = {
    section,
    title: str(fd, "title"),
    organization: str(fd, "organization"),
    period: str(fd, "period"),
    description: text(fd, "description"),
    url: str(fd, "url"),
    sort_order: int(fd, "sort_order"),
    visibility: visibility(fd),
  };
  if (!row.title) return { error: "제목을 적어주세요." };
  const { error } = id ? await supabase.from("cv_items").update(row).eq("id", id) : await supabase.from("cv_items").insert(row);
  if (error) return dbError(error);
  revalidatePath("/cv");
  redirect(`/cv#${section}`);
}

export async function deleteCvItem(fd: FormData) {
  await requireOwner("/cv");
  const supabase = await createClient();
  await supabase.from("cv_items").delete().eq("id", str(fd, "id"));
  revalidatePath("/cv");
  redirect("/cv");
}

export async function saveProject(_: ActionResult, fd: FormData): Promise<ActionResult> {
  await requireOwner("/cv");
  const supabase = await createClient();
  const id = str(fd, "id");
  const title = str(fd, "title");
  if (!title) return { error: "프로젝트 제목을 적어주세요." };
  let oldMedia: MediaItem[] = [];
  if (id) {
    const { data } = await supabase.from("projects").select("media").eq("id", id).single();
    oldMedia = (data?.media ?? []) as MediaItem[];
  }
  const media: MediaItem[] = jsonArray<string>(fd, "media").map((path) => ({
    path,
    type: isVideo(path) ? "video" : "image",
    caption: oldMedia.find((m) => m.path === path)?.caption ?? "",
  }));
  const links = String(fd.get("links") ?? "")
    .split("\n")
    .map((l) => l.trim())
    .filter(Boolean)
    .map((l) => {
      const m = l.match(/^(.*?)\s*[|｜]\s*(https?:\/\/\S+)$/);
      return m ? { label: m[1] || m[2], url: m[2] } : { label: l, url: l };
    })
    .filter((l) => /^https?:\/\//.test(l.url));
  const row = {
    title,
    slug: str(fd, "slug") || slugify(title),
    period: str(fd, "period"),
    summary: text(fd, "summary"),
    purpose: text(fd, "purpose"),
    problem: text(fd, "problem"),
    approach: text(fd, "approach"),
    technologies: lines(fd, "technologies"),
    results: text(fd, "results"),
    learnings: text(fd, "learnings"),
    links,
    media,
    sort_order: int(fd, "sort_order"),
    visibility: visibility(fd),
  };
  const { error } = id ? await supabase.from("projects").update(row).eq("id", id) : await supabase.from("projects").insert(row);
  if (error) return dbError(error, error.code === "23505" ? "같은 주소(slug)의 프로젝트가 이미 있어요." : undefined);
  const removed = oldMedia.map((m) => m.path).filter((p) => !media.some((m) => m.path === p));
  if (removed.length) await supabase.storage.from("public-media").remove(removed);
  revalidatePath("/cv");
  redirect(`/cv/projects/${encodeURIComponent(row.slug)}`);
}

export async function deleteProject(fd: FormData) {
  await requireOwner("/cv");
  const supabase = await createClient();
  const id = str(fd, "id");
  const { data } = await supabase.from("projects").select("media").eq("id", id).single();
  await supabase.from("projects").delete().eq("id", id);
  const paths = ((data?.media ?? []) as MediaItem[]).map((m) => m.path);
  if (paths.length) await supabase.storage.from("public-media").remove(paths);
  revalidatePath("/cv");
  redirect("/cv#projects");
}
