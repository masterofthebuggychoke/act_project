"use client";

import { useMemo, useRef, useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { MediaUploader, type UploadedMedia } from "@/components/MediaUploader";
import { Envelope } from "@/components/capsule/Envelope";
import { formatDate } from "@/lib/dates";
import { OPEN_PRESETS, resolveOpenDate } from "@/app/recovery/time-capsule/presets";
import { saveLetterDraft, sealLetter } from "@/app/recovery/time-capsule/actions";

export interface ComposerInitial {
  id: string | null;
  title: string;
  body: string;
  written_on: string;
  open_on: string | null;
  notify_email: boolean;
  notify_address: string;
  email_full_content: boolean;
  photos: UploadedMedia[];
}

export function LetterComposer({
  initial,
  today,
  emailConfigured,
  emailMissing,
}: {
  initial: ComposerInitial;
  today: string;
  emailConfigured: boolean;
  emailMissing: string[];
}) {
  const router = useRouter();
  const formRef = useRef<HTMLFormElement>(null);
  const [id, setId] = useState<string | null>(initial.id);
  const [preset, setPreset] = useState<string>(initial.open_on ? "custom" : "1y");
  const [customDate, setCustomDate] = useState(initial.open_on ?? "");
  const [notify, setNotify] = useState(initial.notify_email);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [confirming, setConfirming] = useState(false);
  const [sealedOn, setSealedOn] = useState<string | null>(null);
  const [pending, start] = useTransition();

  const openOn = useMemo(() => resolveOpenDate(preset, customDate, today), [preset, customDate, today]);

  async function save(): Promise<string | null> {
    if (!formRef.current) return null;
    const fd = new FormData(formRef.current);
    if (id) fd.set("id", id);
    const res = await saveLetterDraft(fd);
    if (!res.ok) {
      setError(res.error);
      return null;
    }
    setError(null);
    if (!id) {
      setId(res.id);
      window.history.replaceState(null, "", `/recovery/time-capsule/write?id=${res.id}`);
    }
    return res.id;
  }

  function onDraft() {
    start(async () => {
      const saved = await save();
      if (saved) setNotice(`임시 저장했어요 · ${new Date().toLocaleTimeString("ko-KR", { hour: "2-digit", minute: "2-digit" })}`);
    });
  }

  function onSeal() {
    start(async () => {
      const saved = await save();
      if (!saved) {
        setConfirming(false);
        return;
      }
      const res = await sealLetter(saved);
      if (!res.ok) {
        setConfirming(false);
        setError(res.error ?? "봉인하지 못했어요.");
        return;
      }
      setConfirming(false);
      setSealedOn(openOn);
    });
  }

  if (sealedOn) {
    return (
      <div className="fixed inset-0 z-50 grid place-items-center bg-paper/95 px-6 backdrop-blur-sm">
        <div className="w-full max-w-md text-center">
          <Envelope flap="closed" flapClass="anim-flap-close" sealClass="anim-stamp">
            <div className="anim-letter-in absolute inset-x-6 -top-24 bottom-6 rounded-[2px] bg-[#fffaf0] shadow-page sheet-lined" />
          </Envelope>
          <div className="anim-fade [animation-delay:2.1s]">
            <p className="mt-10 font-hand text-3xl text-ink">편지를 봉인했어요.</p>
            <p className="mt-2 text-sepia">{formatDate(sealedOn)}에 다시 만나요.</p>
            <button onClick={() => router.push("/recovery/time-capsule?tab=sealed")} className="btn mt-8">
              편지함으로
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <>
      <form
        ref={formRef}
        onSubmit={(e) => e.preventDefault()}
        className="relative mx-auto max-w-3xl rounded-[3px] border border-tan/50 bg-[#fbf5e8] px-6 py-10 shadow-lift sm:px-14 sm:py-14"
        style={{
          backgroundImage:
            "var(--noise), linear-gradient(to right, transparent 3.2rem, rgba(140,74,60,.18) 3.2rem, rgba(140,74,60,.18) calc(3.2rem + 1px), transparent calc(3.2rem + 1px))",
        }}
      >
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <label className="block flex-1">
            <span className="sr-only">편지 제목</span>
            <input
              name="title"
              defaultValue={initial.title}
              placeholder="편지 제목"
              className="w-full border-0 border-b border-tan/70 bg-transparent pb-2 font-hand text-4xl text-ink placeholder:text-tan/80 focus:border-sepia focus:outline-none"
            />
          </label>
          <label className="text-sm text-sepia">
            작성일{" "}
            <input name="written_on" type="date" defaultValue={initial.written_on} className="ml-1 border-0 bg-transparent text-ink" />
          </label>
        </div>

        <p className="mt-8 font-hand text-2xl text-sepia">미래의 나에게,</p>
        <textarea
          name="body"
          defaultValue={initial.body}
          rows={16}
          placeholder="지금의 생각과 감정, 고민, 바람을…"
          className="sheet-lined mt-2 w-full resize-y border-0 bg-transparent font-myeongjo text-[1.05rem] leading-[2rem] text-ink placeholder:text-tan/80 focus:outline-none"
          style={{ backgroundColor: "transparent" }}
        />

        <div className="mt-8">
          <span className="label">사진 동봉</span>
          <MediaUploader
            name="photos"
            bucket="letters"
            folder={id ?? undefined}
            ensureFolder={save}
            initial={initial.photos}
            label="사진 넣기"
          />
        </div>

        <fieldset className="stitch mt-10 pt-8">
          <legend className="label">언제 열어볼까요</legend>
          <input type="hidden" name="preset" value={preset} />
          <div className="mt-2 flex flex-wrap gap-2">
            {OPEN_PRESETS.map((p) => (
              <button
                type="button"
                key={p.key}
                onClick={() => setPreset(p.key)}
                className={`rounded-full border px-4 py-1.5 text-sm transition ${
                  preset === p.key ? "border-ink bg-ink text-paper" : "border-tan text-sepia hover:border-sepia"
                }`}
              >
                {p.label}
              </button>
            ))}
          </div>
          {preset === "custom" && (
            <input
              type="date"
              name="open_on"
              min={today}
              value={customDate}
              onChange={(e) => setCustomDate(e.target.value)}
              className="input mt-3 max-w-xs"
            />
          )}
          <p className="mt-3 text-sm text-ink">
            {openOn ? (
              <>
                개봉 예정일 <strong className="font-medium">{formatDate(openOn)}</strong>
                <span className="text-sepia"> · 그날 0시(내 시간대 기준)부터 열 수 있어요</span>
              </>
            ) : (
              <span className="text-sepia">날짜를 골라주세요.</span>
            )}
          </p>
        </fieldset>

        <fieldset className="stitch mt-8 space-y-3 pt-8">
          <legend className="label">이메일 알림</legend>
          <label className="flex items-start gap-3 text-sm">
            <input
              type="checkbox"
              name="notify_email"
              checked={notify}
              onChange={(e) => setNotify(e.target.checked)}
              className="mt-1 accent-[#3d362f]"
            />
            <span>개봉일에 홈페이지 링크가 담긴 이메일을 받을게요.</span>
          </label>
          {notify && (
            <div className="space-y-3 pl-7">
              <input
                name="notify_address"
                type="email"
                defaultValue={initial.notify_address}
                placeholder="받을 이메일 주소"
                className="input max-w-sm"
              />
              <label className="flex items-start gap-3 text-sm">
                <input
                  type="checkbox"
                  name="email_full_content"
                  defaultChecked={initial.email_full_content}
                  className="mt-1 accent-[#3d362f]"
                />
                <span>
                  편지 전문도 이메일에 함께 담기 <span className="text-sepia">(선택 · 이메일은 사이트보다 덜 사적인 공간이에요)</span>
                </span>
              </label>
              {!emailConfigured && (
                <p className="rounded-[3px] border border-wax/30 bg-wax/5 px-3 py-2 text-xs text-wax">
                  이메일 발송이 아직 연동되지 않았어요 (미설정: {emailMissing.join(", ")}). 설정은 저장되지만, 연동 전까지는 메일이
                  발송되지 않습니다. 연동 후 예약 작업이 돌면 개봉일이 지난 편지부터 보내요.
                </p>
              )}
            </div>
          )}
          {!notify && <input type="hidden" name="notify_address" value={initial.notify_address} />}
        </fieldset>

        {error && (
          <p role="alert" className="mt-8 rounded-[3px] border border-wax/40 bg-wax/5 px-3 py-2 text-sm text-wax">
            {error}
          </p>
        )}

        <div className="mt-10 flex flex-wrap items-center justify-end gap-3">
          {notice && <span className="mr-auto text-xs text-sepia">{notice}</span>}
          <Link href="/recovery/time-capsule" className="btn-quiet">
            편지함
          </Link>
          <button type="button" onClick={onDraft} disabled={pending} className="btn-ghost">
            {pending && !confirming ? "저장하는 중…" : "임시 저장"}
          </button>
          <button
            type="button"
            onClick={() => {
              setError(null);
              setConfirming(true);
            }}
            disabled={pending}
            className="btn !border-wax !bg-wax hover:!bg-wax/90"
          >
            편지 봉인하기
          </button>
        </div>
      </form>

      {confirming && (
        <div role="dialog" aria-modal className="fixed inset-0 z-40 grid place-items-center bg-ink/30 px-6">
          <div className="sheet w-full max-w-md px-8 py-10 text-center">
            <p className="font-hand text-3xl">이대로 봉인할까요?</p>
            <p className="mt-4 text-sm text-sepia">
              봉인하면 <strong className="text-ink">{openOn ? formatDate(openOn) : "개봉일"}</strong> 전까지는 이 편지를 다시
              읽거나 고칠 수 없어요. 제목과 날짜만 보입니다.
            </p>
            <div className="mt-8 flex justify-center gap-3">
              <button onClick={() => setConfirming(false)} disabled={pending} className="btn-ghost">
                조금 더 쓸게요
              </button>
              <button onClick={onSeal} disabled={pending} className="btn !border-wax !bg-wax">
                {pending ? "봉인하는 중…" : "봉인하기"}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
