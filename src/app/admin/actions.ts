"use server";

import { revalidatePath } from "next/cache";
import { requireOwner } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { bool, dbError, str } from "@/lib/form";
import { runCapsuleMailer } from "@/lib/capsule-mailer";
import type { ActionResult, PageKey } from "@/lib/types";

const PAGES: PageKey[] = ["compass", "manual", "cv", "nostalgia", "capsule"];

export async function saveSettings(_: ActionResult, fd: FormData): Promise<ActionResult> {
  await requireOwner("/admin");
  const supabase = await createClient();
  const tz = str(fd, "timezone") || "Asia/Seoul";
  try {
    new Intl.DateTimeFormat("en", { timeZone: tz });
  } catch {
    return { error: `알 수 없는 시간대예요: ${tz}` };
  }
  const visibility = Object.fromEntries(PAGES.map((p) => [p, p === "capsule" ? false : bool(fd, `vis_${p}`)]));
  const { error } = await supabase
    .from("site_settings")
    .update({
      site_title: str(fd, "site_title") || "Personal Life Archive",
      tagline: str(fd, "tagline"),
      tagline_ko: str(fd, "tagline_ko"),
      owner_name: str(fd, "owner_name"),
      timezone: tz,
      visibility,
    })
    .eq("id", 1);
  if (error) return dbError(error);
  revalidatePath("/", "layout");
  return { ok: true, message: "저장했어요." };
}

export async function runMailerNow(): Promise<ActionResult> {
  await requireOwner("/admin");
  try {
    const r = await runCapsuleMailer();
    if (!r.configured) return { error: `이메일이 연동되지 않아 실행하지 않았어요. (미설정: ${r.missing.join(", ")})` };
    if (r.failed.length) return { error: `${r.sent}통 발송, ${r.failed.length}통 실패: ${r.failed.map((f) => f.error).join(" / ")}` };
    return { ok: true, message: r.claimed ? `${r.sent}통 발송했어요.` : "지금 보낼 알림이 없어요." };
  } catch (e) {
    return { error: e instanceof Error ? e.message : String(e) };
  }
}
