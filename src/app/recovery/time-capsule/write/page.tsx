import { notFound, redirect } from "next/navigation";
import { PageShell } from "@/components/PageShell";
import { LetterComposer, type ComposerInitial } from "@/components/capsule/LetterComposer";
import { requireOwner } from "@/lib/auth";
import { getSettings } from "@/lib/settings";
import { emailStatus } from "@/lib/env";
import { isUuid } from "@/lib/form";
import { createClient } from "@/lib/supabase/server";
import { signedUrls } from "@/lib/storage";
import { todayIn } from "@/lib/dates";

export const metadata = { title: "편지 쓰기 · Time Capsule" };
export const dynamic = "force-dynamic";

export default async function WritePage({ searchParams }: { searchParams: Promise<{ id?: string }> }) {
  const { id } = await searchParams;
  const viewer = await requireOwner("/recovery/time-capsule/write");
  const [settings, supabase] = await Promise.all([getSettings(), createClient()]);
  const today = todayIn(settings.timezone);
  let initial: ComposerInitial = {
    id: null,
    title: "",
    body: "",
    written_on: today,
    open_on: null,
    notify_email: false,
    notify_address: viewer.user?.email ?? "",
    email_full_content: false,
    photos: [],
  };
  if (id) {
    if (!isUuid(id)) notFound();
    const { data: l } = await supabase.from("letters").select("*").eq("id", id).maybeSingle();
    if (!l) notFound();
    if (l.status !== "draft") redirect(`/recovery/time-capsule/${id}`);
    const { data: c } = await supabase.from("letter_contents").select("*").eq("letter_id", id).maybeSingle();
    const photos: string[] = c?.photos ?? [];
    const urls = await signedUrls(supabase, "letters", photos);
    initial = {
      id,
      title: l.title,
      body: c?.body ?? "",
      written_on: l.written_on,
      open_on: l.open_on,
      notify_email: l.notify_email,
      notify_address: l.notify_address || viewer.user?.email || "",
      email_full_content: l.email_full_content,
      photos: photos.map((p) => ({ path: p, url: urls[p] ?? "" })),
    };
  }
  const email = emailStatus();
  return (
    <PageShell eyebrow="Time Capsule" title="미래의 나에게" back={{ href: "/recovery/time-capsule", label: "편지함" }}>
      <LetterComposer initial={initial} today={today} emailConfigured={email.configured} emailMissing={email.missing} />
    </PageShell>
  );
}
