import Link from "next/link";
import { getViewer } from "@/lib/auth";
import { getSettings } from "@/lib/settings";
import type { PageKey } from "@/lib/types";

const CORNERS: { href: string; key: PageKey; no: string; title: string; ko: string; text: string; tab: string }[] = [
  {
    href: "/compass",
    key: "compass",
    no: "I",
    title: "Life Compass",
    ko: "나의 삶에 대한 방향성",
    text: "앞으로 어떤 사람이 되고 싶은지, 어떤 삶을 살아가고 싶은지 기록하는 곳.",
    tab: "bg-[#B9A98F]",
  },
  {
    href: "/manual",
    key: "manual",
    no: "II",
    title: "Life Manual",
    ko: "나의 삶에 대한 매뉴얼",
    text: "중요하게 여기는 가치와, 그 가치가 흔들리지 않도록 정리한 행동강령.",
    tab: "bg-[#A68F74]",
  },
  {
    href: "/cv",
    key: "cv",
    no: "III",
    title: "My CV",
    ko: "학업과 전문성에 대한 기록",
    text: "전공과 학업, 연구 경험, 그리고 지금까지 해온 프로젝트들.",
    tab: "bg-[#8E7A64]",
  },
  {
    href: "/recovery",
    key: "nostalgia",
    no: "IV",
    title: "Recovery Corner",
    ko: "다시 나 자신을 회복하는 공간",
    text: "지치고 무기력할 때, 행복했던 추억을 꺼내 보고 미래의 나에게 편지를 남기는 곳.",
    tab: "bg-[#8C4A3C]/80",
  },
];

export default async function Home() {
  const [settings, viewer] = await Promise.all([getSettings(), getViewer()]);
  return (
    <main className="mx-auto max-w-6xl px-5 pb-24 pt-6 sm:px-8">
      <div className="sheet relative grid overflow-hidden lg:grid-cols-2">
        {/* left page — the cover */}
        <section className="relative flex flex-col justify-between border-b border-tan/40 px-8 py-14 sm:px-14 lg:border-b-0 lg:border-r lg:py-20">
          <div className="pointer-events-none absolute inset-y-0 right-0 hidden w-10 bg-gradient-to-l from-[#3d362f]/[.06] to-transparent lg:block" />
          <div>
            <p className="eyebrow">Vol. I — {new Date().getFullYear()}</p>
            <h1 className="mt-6 text-5xl leading-[1.1] sm:text-6xl">{settings.site_title}</h1>
            <div className="mt-8 h-px w-16 bg-tan" />
            <p className="mt-8 font-serif text-2xl italic text-ink/85">{settings.tagline}</p>
            <p className="mt-4 text-sepia">{settings.tagline_ko}</p>
          </div>
          <p className="mt-16 font-hand text-2xl text-sepia">
            과거의 나를 기억하고, 현재의 나를 돌아보며, 미래의 나를 그려가는 공간.
          </p>
        </section>

        {/* right page — table of contents */}
        <section className="relative px-6 py-12 sm:px-12 lg:py-20">
          <div className="pointer-events-none absolute inset-y-0 left-0 hidden w-10 bg-gradient-to-r from-[#3d362f]/[.06] to-transparent lg:block" />
          <p className="eyebrow text-center">Contents</p>
          <ol className="mt-8 space-y-3">
            {CORNERS.map((c) => {
              const locked =
                !viewer.isOwner &&
                (c.key === "nostalgia" ? !settings.visibility.nostalgia && !settings.visibility.capsule : !settings.visibility[c.key]);
              return (
                <li key={c.href} className="relative">
                  <Link
                    href={c.href}
                    className="group relative block rounded-[3px] border border-transparent px-4 py-4 transition hover:border-tan/50 hover:bg-parchment/40 sm:pr-16"
                  >
                    <span
                      aria-hidden
                      className={`absolute -right-6 top-3 hidden h-9 w-10 rounded-l-[3px] shadow-page transition group-hover:-right-8 sm:block lg:-right-12 lg:group-hover:-right-14 ${c.tab}`}
                    />
                    <div className="flex items-baseline gap-4">
                      <span className="w-8 shrink-0 font-serif text-lg italic text-tan">{c.no}</span>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-baseline gap-3">
                          <h2 className="text-2xl group-hover:underline">{c.title}</h2>
                          <span className="hidden flex-1 border-b border-dotted border-tan/70 sm:block" />
                          {locked && (
                            <span className="text-xs text-tan" title="비공개">
                              ⚿ private
                            </span>
                          )}
                        </div>
                        <p className="mt-0.5 font-myeongjo text-sm text-sepia">{c.ko}</p>
                        <p className="mt-2 text-sm text-ink/75">{c.text}</p>
                      </div>
                    </div>
                  </Link>
                </li>
              );
            })}
          </ol>
        </section>
      </div>
    </main>
  );
}
