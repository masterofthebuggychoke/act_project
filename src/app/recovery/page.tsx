import Link from "next/link";
import { PageShell } from "@/components/PageShell";

export const metadata = { title: "Recovery Corner" };

export default function RecoveryPage() {
  return (
    <PageShell
      eyebrow="Chapter IV"
      title="Recovery Corner"
      subtitle={
        <>
          <p className="font-myeongjo">다시 나 자신을 회복하는 공간</p>
          <p className="mt-3 font-hand text-2xl text-sepia">여기서는 아무것도 해내지 않아도 괜찮아. 잠깐 쉬어가자.</p>
        </>
      }
      width="max-w-5xl"
    >
      <div className="grid gap-8 md:grid-cols-2">
        <Link href="/recovery/nostalgia" className="group sheet block px-8 pb-10 pt-12 transition hover:-translate-y-1 hover:shadow-lift">
          <div className="relative mx-auto h-44 w-56" aria-hidden>
            <div className="polaroid absolute left-4 top-4 h-36 w-32 -rotate-6 transition group-hover:-rotate-12">
              <div className="h-full bg-parchment" />
            </div>
            <div className="polaroid absolute right-4 top-0 h-36 w-32 rotate-6 transition group-hover:rotate-12">
              <div className="h-full bg-[#d9ccb8]" />
            </div>
          </div>
          <p className="eyebrow mt-6 text-center">From my past self</p>
          <h2 className="mt-1 text-center text-4xl">Nostalgia</h2>
          <p className="mt-2 text-center font-myeongjo text-sepia">과거의 나로부터.</p>
          <p className="mx-auto mt-4 max-w-xs text-center text-sm text-ink/75">
            살아오면서 행복했던 순간과 소중한 추억들을 다시 만나보는 곳.
          </p>
        </Link>

        <Link href="/recovery/time-capsule" className="group sheet block px-8 pb-10 pt-12 transition hover:-translate-y-1 hover:shadow-lift">
          <div className="relative mx-auto h-44 w-60" aria-hidden>
            <div className="absolute inset-x-0 bottom-2 h-32 rounded-[3px] border border-tan/70 bg-[#efe5d4] shadow-page" />
            <div
              className="absolute inset-x-0 bottom-[4.5rem] h-16 origin-top border-tan/70 bg-[#e6d9c3] transition group-hover:-translate-y-1"
              style={{ clipPath: "polygon(0 0, 100% 0, 50% 100%)" }}
            />
            <div className="absolute left-1/2 top-[4.6rem] grid h-10 w-10 -translate-x-1/2 place-items-center rounded-full bg-wax text-sm text-paper shadow-page">
              ✦
            </div>
          </div>
          <p className="eyebrow mt-6 text-center">To my future self</p>
          <h2 className="mt-1 text-center text-4xl">Time Capsule</h2>
          <p className="mt-2 text-center font-myeongjo text-sepia">미래의 나에게.</p>
          <p className="mx-auto mt-4 max-w-xs text-center text-sm text-ink/75">
            지금의 생각과 감정, 고민, 바람을 미래의 나에게 편지로 전하는 곳.
          </p>
        </Link>
      </div>
    </PageShell>
  );
}
