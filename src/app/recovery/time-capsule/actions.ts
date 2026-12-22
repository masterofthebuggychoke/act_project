"use server";

import { revalidatePath } from "next/cache";
import { requireOwner } from "@/lib/auth";
import { getSettings } from "@/lib/settings";
import { createClient } from "@/lib/supabase/server";
import { bool, isUuid, jsonArray, str, text } from "@/lib/form";
import { isValidDate, startOfDayInZone, todayIn } from "@/lib/dates";
import { resolveOpenDate } from "./presets";

type SaveResult = { ok: true; id: string } | { ok: false; error: string };

/** Creates or updates a draft. Sealed letters are rejected by RLS (only drafts are updatable). */
export async function saveLetterDraft(fd: FormData): Promise<SaveResult> {
  await requireOwner("/recovery/time-capsule");
  const [supabase, settings] = await Promise.all([createClient(), getSettings()]);
  const tz = settings.timezone;
  const today = todayIn(tz);
  let id = str(fd, "id");
  if (id && !isUuid(id)) return { ok: false, error: "잘못된 편지입니다." };

  const openOn = resolveOpenDate(str(fd, "preset"), str(fd, "open_on"), today);
  if (openOn && !isValidDate(openOn)) return { ok: false, error: "개봉 날짜가 올바르지 않아요." };
  if (openOn && openOn <= today) return { ok: false, error: "개봉 날짜는 내일 이후여야 해요." };
  const writtenOn = str(fd, "written_on");

  const meta = {
    title: str(fd, "title"),
    written_on: isValidDate(writtenOn) ? writtenOn : today,
    open_on: openOn,
    timezone: tz,
    open_at: openOn ? startOfDayInZone(openOn, tz) : null,
    notify_email: bool(fd, "notify_email"),
    notify_address: str(fd, "notify_address"),
    email_full_content: bool(fd, "email_full_content"),
  };

  if (id) {
    const { data, error } = await supabase.from("letters").update(meta).eq("id", id).eq("status", "draft").select("id");
    if (error) return { ok: false, error: `저장하지 못했어요. (${error.message})` };
    if (!data?.length) return { ok: false, error: "이미 봉인된 편지는 고칠 수 없어요." };
  } else {
    const { data, error } = await supabase.from("letters").insert(meta).select("id").single();
    if (error || !data) return { ok: false, error: `저장하지 못했어요. (${error?.message ?? "unknown"})` };
    id = data.id as string;
  }

  const photos = jsonArray<string>(fd, "photos").filter((p) => p.startsWith(`${id}/`));
  const { error: cErr } = await supabase
    .from("letter_contents")
    .upsert({ letter_id: id, body: text(fd, "body"), photos }, { onConflict: "letter_id" });
  if (cErr) return { ok: false, error: `본문을 저장하지 못했어요. (${cErr.message})` };

  revalidatePath("/recovery/time-capsule");
  return { ok: true, id };
}

const SEAL_ERRORS: Record<string, string> = {
  "open date must be in the future": "개봉 날짜를 미래의 날짜로 골라주세요.",
  "title is required": "편지 제목을 적어주세요.",
  "letter body is empty": "편지 내용이 비어 있어요.",
  "letter is already sealed": "이미 봉인된 편지예요.",
  "notification email address is required": "알림을 받을 이메일 주소를 적어주세요.",
};

export async function sealLetter(id: string): Promise<{ ok: boolean; error?: string }> {
  await requireOwner("/recovery/time-capsule");
  if (!isUuid(id)) return { ok: false, error: "잘못된 편지입니다." };
  const supabase = await createClient();
  const { error } = await supabase.rpc("seal_letter", { p_id: id });
  if (error) {
    const known = Object.entries(SEAL_ERRORS).find(([k]) => error.message.includes(k));
    return { ok: false, error: known ? known[1] : `봉인하지 못했어요. (${error.message})` };
  }
  revalidatePath("/recovery/time-capsule");
  return { ok: true };
}

export async function markLetterOpened(id: string): Promise<{ ok: boolean }> {
  await requireOwner("/recovery/time-capsule");
  if (!isUuid(id)) return { ok: false };
  const supabase = await createClient();
  const { error } = await supabase.rpc("mark_letter_opened", { p_id: id });
  revalidatePath("/recovery/time-capsule");
  return { ok: !error };
}

export async function deleteLetter(fd: FormData) {
  await requireOwner("/recovery/time-capsule");
  const id = str(fd, "id");
  if (!isUuid(id)) return;
  const supabase = await createClient();
  const { data: files } = await supabase.storage.from("letters").list(id);
  if (files?.length) await supabase.storage.from("letters").remove(files.map((f) => `${id}/${f.name}`));
  await supabase.from("letters").delete().eq("id", id);
  revalidatePath("/recovery/time-capsule");
}
