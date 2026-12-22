import Link from "next/link";
import { notFound } from "next/navigation";
import { PageShell } from "@/components/PageShell";
import { Prose } from "@/components/Prose";
import { getViewer } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { publicMediaUrl } from "@/lib/storage";
import type { Project } from "@/lib/types";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const supabase = await createClient();
  const { data } = await supabase.from("projects").select("title").eq("slug", decodeURIComponent(slug)).maybeSingle();
  return { title: data?.title ?? "Project" };
}

const BLOCKS: [keyof Project, string, string][] = [
  ["purpose", "Purpose", "목적"],
  ["problem", "Problem", "문제 정의"],
  ["approach", "Approach", "접근 방법"],
  ["results", "Results", "주요 결과"],
  ["learnings", "What I Learned", "배운 점"],
];

export default async function ProjectPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const [viewer, supabase] = await Promise.all([getViewer(), createClient()]);
  const { data } = await supabase.from("projects").select("*").eq("slug", decodeURIComponent(slug)).maybeSingle();
  if (!data) notFound();
  const p = data as Project;
  return (
    <PageShell
      eyebrow={p.period || "Project"}
      title={p.title}
      back={{ href: "/cv#projects", label: "My CV" }}
      subtitle={p.summary}
      actions={
        viewer.isOwner && (
          <Link href={`/cv/projects/edit/${p.id}`} className="btn-ghost">
            편집
          </Link>
        )
      }
    >
      <article className="sheet px-6 py-10 sm:px-14 sm:py-14">
        {p.technologies.length > 0 && (
          <section className="mb-10">
            <h2 className="eyebrow mb-3 text-base">Technologies · 사용한 기술</h2>
            <p className="flex flex-wrap gap-2">
              {p.technologies.map((t) => (
                <span key={t} className="chip !text-sm">
                  {t}
                </span>
              ))}
            </p>
          </section>
        )}
        {p.media.length > 0 && (
          <section className="mb-12 grid gap-6 sm:grid-cols-2">
            {p.media.map((m, i) => (
              <figure key={m.path} className={`polaroid ${i % 2 ? "rotate-[0.6deg]" : "-rotate-[0.6deg]"}`}>
                {m.type === "video" ? (
                  <video src={publicMediaUrl(m.path)} controls className="w-full" />
                ) : (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={publicMediaUrl(m.path)} alt={m.caption ?? ""} className="w-full object-cover" />
                )}
                {m.caption && <figcaption className="mt-3 text-center font-hand text-xl text-sepia">{m.caption}</figcaption>}
              </figure>
            ))}
          </section>
        )}
        <div className="space-y-10">
          {BLOCKS.filter(([k]) => String(p[k] ?? "").trim()).map(([k, en, ko]) => (
            <section key={k}>
              <h2 className="text-2xl">
                {en} <span className="ml-1 font-myeongjo text-sm text-sepia">{ko}</span>
              </h2>
              <Prose text={String(p[k])} className="mt-4 max-w-prose" />
            </section>
          ))}
        </div>
        {p.links.length > 0 && (
          <section className="stitch mt-12 pt-8">
            <h2 className="eyebrow mb-3 text-base">Links · 관련 자료</h2>
            <ul className="space-y-1">
              {p.links.map((l) => (
                <li key={l.url}>
                  <a href={l.url} target="_blank" rel="noreferrer" className="underline decoration-tan hover:decoration-ink">
                    {l.label}
                  </a>
                </li>
              ))}
            </ul>
          </section>
        )}
      </article>
    </PageShell>
  );
}
