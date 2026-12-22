import { Prose } from "@/components/Prose";
import { formatDate } from "@/lib/dates";
import type { MemoryView } from "@/app/recovery/nostalgia/data";

/** Full view of one memory. No hooks: usable from server and client components. */
export function MemoryCard({ m, footer }: { m: MemoryView; footer?: React.ReactNode }) {
  const [first, ...rest] = m.photoUrls;
  return (
    <article className="sheet relative px-6 py-10 sm:px-12">
      {m.bookmarked && <span className="ribbon" aria-label="책갈피" />}
      <div className="grid gap-10 md:grid-cols-[minmax(0,20rem)_1fr]">
        <div className="space-y-6">
          {first ? (
            <figure className="polaroid -rotate-2">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={first} alt={m.title} className="anim-develop aspect-square w-full object-cover" />
              <figcaption className="mt-3 text-center font-hand text-2xl text-sepia">{m.title}</figcaption>
            </figure>
          ) : (
            <div className="polaroid -rotate-2">
              <div className="grid aspect-square place-items-center bg-parchment/60 font-hand text-2xl text-sepia">{m.title}</div>
            </div>
          )}
          {rest.length > 0 && (
            <div className="grid grid-cols-3 gap-2">
              {rest.map((u, i) => (
                <a key={u} href={u} target="_blank" rel="noreferrer" className={`polaroid !p-1.5 !pb-1.5 ${i % 2 ? "rotate-2" : "-rotate-1"}`}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={u} alt="" className="aspect-square w-full object-cover" />
                </a>
              ))}
            </div>
          )}
        </div>
        <div className="min-w-0">
          <p className="eyebrow">{m.category}</p>
          <h2 className="mt-1 font-myeongjo text-3xl">{m.title}</h2>
          <p className="mt-2 text-sm text-sepia">
            {[m.memory_date && formatDate(m.memory_date), m.place].filter(Boolean).join("  ·  ")}
          </p>
          <div className="mt-8 space-y-8">
            {m.situation && (
              <section>
                <h3 className="eyebrow text-sm">그때의 상황</h3>
                <Prose text={m.situation} className="mt-2 font-myeongjo leading-[2]" />
              </section>
            )}
            {m.feelings && (
              <section>
                <h3 className="eyebrow text-sm">그때 느꼈던 감정</h3>
                <Prose text={m.feelings} className="mt-2 font-myeongjo leading-[2]" />
              </section>
            )}
            {m.why_precious && (
              <section className="rounded-[3px] bg-parchment/50 px-5 py-4">
                <h3 className="eyebrow text-sm">이 추억이 소중한 이유</h3>
                <Prose text={m.why_precious} className="mt-2 font-hand text-2xl leading-snug text-ink/85" />
              </section>
            )}
            {m.videoUrl && <video src={m.videoUrl} controls className="w-full rounded-[3px] shadow-page" />}
            {m.music_url && (
              <p>
                <a href={m.music_url} target="_blank" rel="noreferrer" className="btn-ghost">
                  ♪ 그때의 음악 듣기
                </a>
              </p>
            )}
          </div>
          {footer && <div className="mt-10 flex flex-wrap gap-4 text-sm">{footer}</div>}
        </div>
      </div>
    </article>
  );
}
