import Link from "next/link";
import { PageShell } from "@/components/PageShell";
import { LockedPage } from "@/components/LockedPage";
import { EmptyState } from "@/components/EmptyState";
import { InlineAction } from "@/components/forms";
import { getViewer } from "@/lib/auth";
import { getSettings } from "@/lib/settings";
import { emailStatus } from "@/lib/env";
import { createClient } from "@/lib/supabase/server";
import { formatDate, timeUntil } from "@/lib/dates";
import type { Letter } from "@/lib/types";
import { deleteLetter } from "./actions";

export const metadata = { title: "Time Capsule" };
export const dynamic = "force-dynamic";

const TABS = [
  { key: "drafts", en: "Drafts", ko: "쓰는 중" },
  { key: "sealed", en: "Sealed Letters", ko: "봉인된 편지" },
  { key: "ready", en: "Ready to Open", ko: "열어볼 수 있는 편지" },
  { key: "opened", en: "Opened Letters", ko: "읽은 편지" },
] as const;

const NOTIFY_LABEL: Record<string, string> = {
  pending: "개봉일에 이메일 알림 예정",
  sending: "알림 보내는 중",
  sent: "알림 메일 발송됨",
  retrying: "알림 발송 재시도 대기",
  failed: "알림 발송 실패",
};

export default async function CapsulePage({ searchParams }: { searchParams: Promise<{ tab?: string }> }) {
  const viewer = await getViewer();
  if (!viewer.isOwner) return <LockedPage title="Time Capsule" />;
  const { tab: tabParam } = await searchParams;
  const [settings, supabase] = await Promise.all([getSettings(), createClient()]);
  const tz = settings.timezone;
  const { data } = await supabase.from("letters").select("*").order("open_at", { ascending: true, nullsFirst: false });
  const letters = (data ?? []) as Letter[];
  const now = Date.now();
  const due = (l: Letter) => l.status === "sealed" && l.open_at && Date.parse(l.open_at) <= now;
  const groups = {
    drafts: letters.filter((l) => l.status === "draft").sort((a, b) => b.updated_at.localeCompare(a.updated_at)),
    sealed: letters.filter((l) => l.status === "sealed" && !due(l)),
    ready: letters.filter((l) => due(l) && !l.opened_at),
    opened: letters.filter((l) => due(l) && l.opened_at).sort((a, b) => (b.opened_at ?? "").localeCompare(a.opened_at ?? "")),
  };
  const tab = (TABS.find((t) => t.key === tabParam)?.key ??
    (groups.ready.length ? "ready" : "sealed")) as keyof typeof groups;
  const list = groups[tab];
  const email = emailStatus();
  const waitingEmail = letters.some((l) => l.notify_email && !l.notification_sent_at && l.status === "sealed");

  return (
    <PageShell
      eyebrow="To my future self"
      title="Time Capsule"
      back={{ href: "/recovery", label: "Recovery Corner" }}
      subtitle={<p className="font-myeongjo">미래의 나에게. 지금의 마음을 봉인해 두는 곳.</p>}
      actions={
        <Link href="/recovery/time-capsule/write" className="btn">
          새 편지 쓰기
        </Link>
      }
      width="max-w-5xl"
    >
      {!email.configured && waitingEmail && (
        <p className="mb-6 rounded-[3px] border border-wax/30 bg-wax/5 px-4 py-3 text-sm text-wax">
          이메일 알림을 켜둔 편지가 있지만, 이메일 발송이 아직 연동되지 않았어요 (미설정: {email.missing.join(", ")}). 편지는 정상적으로
          봉인·개봉되며, 메일만 발송되지 않습니다.
        </p>
      )}

      <nav className="-mb-px flex gap-1 overflow-x-auto px-2" aria-label="편지함">
        {TABS.map((t) => (
          <Link
            key={t.key}
            href={`/recovery/time-capsule?tab=${t.key}`}
            aria-current={tab === t.key ? "page" : undefined}
            className={`shrink-0 rounded-t-[4px] border border-b-0 px-4 pb-2 pt-3 text-sm ${
              tab === t.key ? "border-tan/50 bg-paper text-ink" : "border-transparent bg-parchment/70 text-sepia hover:bg-parchment"
            }`}
          >
            <span className="font-serif text-base">{t.en}</span>
            <span className="ml-2 text-xs text-tan">{groups[t.key].length}</span>
          </Link>
        ))}
      </nav>

      <div className="sheet px-5 py-10 sm:px-10">
        <p className="mb-8 font-myeongjo text-sepia">{TABS.find((t) => t.key === tab)?.ko}</p>
        {list.length === 0 ? (
          <EmptyState
            title={
              tab === "drafts"
                ? "쓰다 만 편지가 없어요"
                : tab === "sealed"
                  ? "아직 봉인된 편지가 없어요"
                  : tab === "ready"
                    ? "지금 열어볼 편지는 없어요"
                    : "아직 읽은 편지가 없어요"
            }
          >
            {(tab === "drafts" || tab === "sealed") && (
              <Link href="/recovery/time-capsule/write" className="underline">
                미래의 나에게 첫 편지 쓰기
              </Link>
            )}
          </EmptyState>
        ) : (
          <ul className="grid gap-6 sm:grid-cols-2">
            {list.map((l) => (
              <li key={l.id} className="relative rounded-[3px] border border-tan/60 bg-[#efe4d1] p-6 shadow-page">
                {l.status === "sealed" && (
                  <span className="absolute right-5 top-5 grid h-9 w-9 place-items-center rounded-full bg-wax text-xs text-paper shadow-page">
                    ✦
                  </span>
                )}
                <h3 className="pr-12 font-hand text-3xl leading-tight">{l.title || "제목 없는 편지"}</h3>
                <dl className="mt-4 grid grid-cols-[5rem_1fr] gap-y-1 text-sm">
                  <dt className="text-sepia">작성일</dt>
                  <dd>{formatDate(l.written_on)}</dd>
                  <dt className="text-sepia">개봉일</dt>
                  <dd>{l.open_on ? formatDate(l.open_on) : "정하지 않음"}</dd>
                  {tab === "sealed" && l.open_on && (
                    <>
                      <dt className="text-sepia">남은 기간</dt>
                      <dd>{timeUntil(l.open_on, l.timezone || tz).label}</dd>
                    </>
                  )}
                  {tab === "opened" && (
                    <>
                      <dt className="text-sepia">읽은 날</dt>
                      <dd>{formatDate(l.opened_at, tz)}</dd>
                    </>
                  )}
                </dl>
                {l.status === "sealed" && l.notify_email && (
                  <p className={`mt-3 text-xs ${l.notification_status === "failed" ? "text-wax" : "text-sepia"}`}>
                    ✉ {NOTIFY_LABEL[l.notification_status] ?? ""}
                    {l.notification_status === "failed" && l.notification_last_error ? ` — ${l.notification_last_error}` : ""}
                  </p>
                )}
                <div className="mt-5 flex flex-wrap items-center gap-4 text-sm">
                  {tab === "drafts" && (
                    <Link href={`/recovery/time-capsule/write?id=${l.id}`} className="btn-ghost">
                      이어 쓰기
                    </Link>
                  )}
                  {tab === "sealed" && (
                    <Link href={`/recovery/time-capsule/${l.id}`} className="btn-quiet">
                      봉투 보기
                    </Link>
                  )}
                  {tab === "ready" && (
                    <Link href={`/recovery/time-capsule/${l.id}`} className="btn !border-wax !bg-wax">
                      개봉하기
                    </Link>
                  )}
                  {tab === "opened" && (
                    <Link href={`/recovery/time-capsule/${l.id}`} className="btn-ghost">
                      다시 읽기
                    </Link>
                  )}
                  {(tab === "drafts" || tab === "opened" || tab === "sealed") && (
                    <InlineAction
                      action={deleteLetter}
                      fields={{ id: l.id }}
                      confirm={
                        tab === "sealed"
                          ? "아직 열지 않은 편지예요. 읽지 않은 채로 영영 지울까요?"
                          : "이 편지를 지울까요? 되돌릴 수 없어요."
                      }
                      className="btn-quiet text-xs"
                    >
                      지우기
                    </InlineAction>
                  )}
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </PageShell>
  );
}
