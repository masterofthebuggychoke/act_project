import { createAdminClient } from "@/lib/supabase/admin";
import { emailStatus, SITE_URL } from "@/lib/env";
import { formatDate } from "@/lib/dates";
import type { Letter } from "@/lib/types";

const MAX_ATTEMPTS = 5;

const esc = (s: string) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

function render(letter: Letter, body: string | null) {
  const link = `${SITE_URL}/recovery/time-capsule/${letter.id}`;
  const subject = `과거의 내가 보낸 편지가 도착했어요 — ${letter.title}`;
  const bodyHtml = body
    ? `<div style="margin:28px 0;padding:24px;background:#fbf5e8;border:1px solid #e8dfd0;font-family:serif;line-height:2;white-space:pre-wrap;color:#3d362f">${esc(body)}</div>`
    : "";
  const html = `<!doctype html><html><body style="margin:0;background:#f8f4eb;padding:32px 16px;font-family:-apple-system,'Apple SD Gothic Neo','Noto Sans KR',sans-serif;color:#3d362f">
  <div style="max-width:560px;margin:0 auto;background:#fffdf8;border:1px solid #e8dfd0;padding:36px 32px">
    <p style="margin:0;color:#897662;font-style:italic;font-family:Georgia,serif">Time Capsule</p>
    <h1 style="font-family:Georgia,serif;font-weight:500;font-size:24px;margin:8px 0 16px">${esc(letter.title)}</h1>
    <p style="margin:0;color:#897662">${formatDate(letter.written_on)}에 쓴 편지가 오늘 열렸어요.</p>
    ${bodyHtml}
    <p style="margin:28px 0 0"><a href="${link}" style="display:inline-block;background:#8c4a3c;color:#f8f4eb;padding:10px 20px;text-decoration:none;border-radius:3px">편지 열어보기</a></p>
    <p style="margin:24px 0 0;font-size:12px;color:#c4ad91">로그인이 필요해요. 편지는 사이트에서 언제든 다시 읽을 수 있습니다.</p>
  </div></body></html>`;
  const textBody = `${letter.title}\n\n${formatDate(letter.written_on)}에 쓴 편지가 오늘 열렸어요.\n\n${body ? body + "\n\n" : ""}편지 열어보기: ${link}`;
  return { subject, html, text: textBody };
}

async function send(to: string, mail: { subject: string; html: string; text: string }, idempotencyKey: string) {
  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
      "Content-Type": "application/json",
      // Resend drops duplicate requests with the same key, a second guard against double sends.
      "Idempotency-Key": idempotencyKey,
    },
    body: JSON.stringify({ from: process.env.EMAIL_FROM, to: [to], subject: mail.subject, html: mail.html, text: mail.text }),
  });
  if (!res.ok) throw new Error(`Resend ${res.status}: ${(await res.text()).slice(0, 300)}`);
}

export type MailRun =
  | { configured: false; missing: string[] }
  | { configured: true; claimed: number; sent: number; failed: { id: string; error: string }[] };

/**
 * Sends opening-day emails for due letters. Each letter is claimed atomically in the
 * database (row lock + lock timestamp), so overlapping runs cannot send twice; failures
 * are recorded and retried on later runs, up to MAX_ATTEMPTS.
 */
export async function runCapsuleMailer(): Promise<MailRun> {
  const status = emailStatus();
  if (!status.configured) return { configured: false, missing: status.missing };

  const admin = createAdminClient();
  const { data, error } = await admin.rpc("claim_due_letter_notifications", { p_limit: 20, p_max_attempts: MAX_ATTEMPTS });
  if (error) throw new Error(`claim failed: ${error.message}`);
  const letters = (data ?? []) as Letter[];
  let sent = 0;
  const failed: { id: string; error: string }[] = [];

  for (const letter of letters) {
    try {
      if (!letter.notify_address) throw new Error("no recipient address");
      let body: string | null = null;
      if (letter.email_full_content) {
        const { data: c } = await admin.from("letter_contents").select("body").eq("letter_id", letter.id).maybeSingle();
        body = c?.body ?? null;
      }
      await send(letter.notify_address, render(letter, body), `letter-open-${letter.id}`);
      await admin.rpc("complete_letter_notification", { p_id: letter.id, p_ok: true, p_max_attempts: MAX_ATTEMPTS });
      sent++;
    } catch (e) {
      const msg = e instanceof Error ? e.message : String(e);
      failed.push({ id: letter.id, error: msg });
      await admin.rpc("complete_letter_notification", {
        p_id: letter.id,
        p_ok: false,
        p_error: msg,
        p_max_attempts: MAX_ATTEMPTS,
      });
    }
  }
  return { configured: true, claimed: letters.length, sent, failed };
}
