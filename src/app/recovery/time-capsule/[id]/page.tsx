import { notFound, redirect } from "next/navigation";
import { PageShell } from "@/components/PageShell";
import { Prose } from "@/components/Prose";
import { Envelope } from "@/components/capsule/Envelope";
import { LetterOpener } from "@/components/capsule/LetterOpener";
import { requireOwner } from "@/lib/auth";
import { getSettings } from "@/lib/settings";
import { isUuid } from "@/lib/form";
import { createClient } from "@/lib/supabase/server";
import { signedUrls } from "@/lib/storage";
import { formatDate, timeUntil } from "@/lib/dates";
import type { Letter } from "@/lib/types";

export const dynamic = "force-dynamic";

export default async function LetterPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!isUuid(id)) notFound();
  await requireOwner(`/recovery/time-capsule/${id}`);
  const [settings, supabase] = await Promise.all([getSettings(), createClient()]);
  const { data } = await supabase.from("letters").select("*").eq("id", id).maybeSingle();
  if (!data) notFound();
  const l = data as Letter;
  if (l.status === "draft") redirect(`/recovery/time-capsule/write?id=${id}`);
  const isDue = Boolean(l.open_at && Date.parse(l.open_at) <= Date.now());
  const back = { href: "/recovery/time-capsule", label: "편지함" };

  if (!isDue) {
    // The body is never requested here — and the database would refuse it anyway.
    return (
      <PageShell eyebrow="Sealed" title={l.title} back={back} width="max-w-2xl">
        <div className="py-6 text-center">
          <Envelope label={<p className="font-hand text-2xl text-ink/80">{formatDate(l.open_on)}에 열어보기</p>} />
          <dl className="mx-auto mt-10 grid max-w-xs grid-cols-2 gap-y-2 text-left text-sm">
            <dt className="text-sepia">작성일</dt>
            <dd>{formatDate(l.written_on)}</dd>
            <dt className="text-sepia">봉인한 날</dt>
            <dd>{formatDate(l.sealed_at, settings.timezone)}</dd>
            <dt className="text-sepia">개봉일</dt>
            <dd>{formatDate(l.open_on)}</dd>
            <dt className="text-sepia">남은 기간</dt>
            <dd>{l.open_on ? timeUntil(l.open_on, l.timezone).label : ""}</dd>
          </dl>
          <p className="mt-10 font-hand text-2xl text-sepia">그날까지, 잘 지내고 있기를.</p>
        </div>
      </PageShell>
    );
  }

  const { data: content } = await supabase.from("letter_contents").select("*").eq("letter_id", id).maybeSingle();
  const photos: string[] = content?.photos ?? [];
  const urls = await signedUrls(supabase, "letters", photos);

  return (
    <PageShell eyebrow={`${formatDate(l.written_on)}의 나로부터`} title={l.title} back={back} width="max-w-3xl">
      <LetterOpener id={l.id} title={l.title} alreadyOpened={Boolean(l.opened_at)}>
        <article
          className="rounded-[3px] border border-tan/50 bg-[#fbf5e8] px-6 py-12 shadow-lift sm:px-14"
          style={{ backgroundImage: "var(--noise)" }}
        >
          <p className="font-hand text-2xl text-sepia">미래의 나에게,</p>
          <Prose text={content?.body ?? ""} className="mt-6 font-myeongjo text-[1.05rem] leading-[2.1]" />
          {photos.length > 0 && (
            <div className="mt-10 grid grid-cols-2 gap-5 sm:grid-cols-3">
              {photos.map((p, i) =>
                urls[p] ? (
                  <a key={p} href={urls[p]} target="_blank" rel="noreferrer" className={`polaroid !pb-4 ${i % 2 ? "rotate-2" : "-rotate-2"}`}>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={urls[p]} alt="" className="aspect-square w-full object-cover" />
                  </a>
                ) : null,
              )}
            </div>
          )}
          <p className="mt-12 text-right font-hand text-2xl text-sepia">{formatDate(l.written_on)}, 과거의 내가</p>
        </article>
        <p className="mt-6 text-center text-xs text-tan">
          {formatDate(l.sealed_at, settings.timezone)}에 봉인 · {formatDate(l.open_on)} 개봉
          {l.opened_at && ` · 처음 읽은 날 ${formatDate(l.opened_at, settings.timezone)}`}
        </p>
      </LetterOpener>
    </PageShell>
  );
}
