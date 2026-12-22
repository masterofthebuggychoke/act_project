import Link from "next/link";
import { PageShell } from "@/components/PageShell";
import { ActionForm, Field, SubmitButton } from "@/components/forms";
import { requireOwner } from "@/lib/auth";
import { getSettings, PAGE_LABELS } from "@/lib/settings";
import { emailStatus } from "@/lib/env";
import type { PageKey } from "@/lib/types";
import { runMailerNow, saveSettings } from "./actions";

export const metadata = { title: "관리" };
export const dynamic = "force-dynamic";

const MANAGE = [
  { href: "/compass/edit/new", label: "Life Compass 글 쓰기", sub: "지나온 생각들 →", subHref: "/compass/history" },
  { href: "/manual/edit/new", label: "Life Manual 행동강령 추가", sub: "카테고리 관리 →", subHref: "/manual/categories" },
  { href: "/cv/edit", label: "CV 프로필 · PDF", sub: "프로젝트 추가 →", subHref: "/cv/projects/edit/new" },
  { href: "/recovery/nostalgia/edit/new", label: "추억 담기", sub: "앨범 →", subHref: "/recovery/nostalgia/album" },
  { href: "/recovery/time-capsule/write", label: "편지 쓰기", sub: "편지함 →", subHref: "/recovery/time-capsule" },
];

export default async function AdminPage() {
  const viewer = await requireOwner("/admin");
  const settings = await getSettings();
  const email = emailStatus();
  return (
    <PageShell eyebrow="Keeper's desk" title="관리" subtitle={`${viewer.user?.email} 로 로그인됨`} width="max-w-5xl">
      <div className="grid gap-8 lg:grid-cols-[1fr_20rem]">
        <div className="space-y-8">
          <ActionForm action={saveSettings} className="sheet space-y-6 px-6 py-8 sm:px-10">
            <h2 className="text-2xl">다이어리 표지</h2>
            <Field label="사이트 이름">
              <input name="site_title" defaultValue={settings.site_title} className="input" />
            </Field>
            <Field label="소개 문구 (영문)">
              <input name="tagline" defaultValue={settings.tagline} className="input" />
            </Field>
            <Field label="소개 문구 (한글)">
              <input name="tagline_ko" defaultValue={settings.tagline_ko} className="input" />
            </Field>
            <div className="grid gap-6 sm:grid-cols-2">
              <Field label="이름 (선택)">
                <input name="owner_name" defaultValue={settings.owner_name} className="input" />
              </Field>
              <Field label="시간대" hint="편지 개봉일 0시의 기준. IANA 이름 (예: Asia/Seoul)">
                <input name="timezone" defaultValue={settings.timezone} className="input" />
              </Field>
            </div>

            <fieldset className="stitch pt-6">
              <legend className="text-xl font-serif">공개 범위</legend>
              <p className="mt-1 text-xs text-sepia">
                체크한 페이지는 로그인하지 않은 방문자도 볼 수 있어요. 개별 글의 공개 범위는 각 글에서 따로 바꿀 수 있고,
                데이터베이스 정책(RLS)으로 적용됩니다.
              </p>
              <ul className="mt-4 space-y-2">
                {(Object.keys(PAGE_LABELS) as PageKey[]).map((k) => (
                  <li key={k}>
                    <label className="flex items-center gap-3 text-sm">
                      <input
                        type="checkbox"
                        name={`vis_${k}`}
                        defaultChecked={settings.visibility[k]}
                        disabled={k === "capsule"}
                        className="accent-[#3d362f]"
                      />
                      {PAGE_LABELS[k]}
                      {k === "capsule" && <span className="text-xs text-tan">— 편지는 항상 나만 볼 수 있어요</span>}
                    </label>
                  </li>
                ))}
              </ul>
            </fieldset>
            <div className="flex justify-end">
              <SubmitButton>저장</SubmitButton>
            </div>
          </ActionForm>

          <section className="sheet px-6 py-8 sm:px-10">
            <h2 className="text-2xl">기록 관리</h2>
            <ul className="mt-4 divide-y divide-tan/30">
              {MANAGE.map((m) => (
                <li key={m.href} className="flex flex-wrap items-center justify-between gap-2 py-3">
                  <Link href={m.href} className="hover:underline">
                    {m.label}
                  </Link>
                  <Link href={m.subHref} className="btn-quiet">
                    {m.sub}
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        </div>

        <aside className="space-y-8">
          <section className="sheet px-6 py-6">
            <h2 className="text-xl">이력 · 백업</h2>
            <p className="mt-2 text-sm text-sepia">모든 글의 작성 · 수정 · 삭제가 날짜와 함께 남아 있어요.</p>
            <Link href="/admin/history" className="btn-ghost mt-4 w-full">
              수정 이력 보기
            </Link>
            <a href="/api/export" className="btn mt-3 w-full">
              전체 데이터 내보내기 (JSON)
            </a>
            <p className="mt-3 text-xs text-tan">
              개봉일 전인 봉인된 편지의 본문은 데이터베이스가 내주지 않으므로 백업 파일에도 포함되지 않아요. 사진 · 영상은 경로 목록만
              포함됩니다.
            </p>
          </section>

          <section className="sheet px-6 py-6">
            <h2 className="text-xl">Time Capsule 이메일</h2>
            {email.configured ? (
              <p className="mt-2 text-sm text-ink">연동됨 · 예약 작업이 매일 0시 5분(KST)에 개봉일이 된 편지를 확인해요.</p>
            ) : (
              <p className="mt-2 text-sm text-wax">
                미연동 — 이메일이 발송되지 않습니다.
                <br />
                미설정: {email.missing.join(", ")}
              </p>
            )}
            <ActionForm action={runMailerNow} className="mt-4">
              <SubmitButton className="btn-ghost w-full" pendingText="확인하는 중…">
                지금 알림 작업 실행
              </SubmitButton>
            </ActionForm>
          </section>
        </aside>
      </div>
    </PageShell>
  );
}
