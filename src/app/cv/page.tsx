import Link from "next/link";
import { PageShell } from "@/components/PageShell";
import { Prose } from "@/components/Prose";
import { LockedPage } from "@/components/LockedPage";
import { getViewer } from "@/lib/auth";
import { getSettings } from "@/lib/settings";
import { createClient } from "@/lib/supabase/server";
import { publicMediaUrl } from "@/lib/storage";
import { formatDate } from "@/lib/dates";
import type { CvItem, CvProfile, CvSection, Project } from "@/lib/types";

export const metadata = { title: "My CV" };

function Section({
  id,
  title,
  ko,
  owner,
  addHref,
  empty,
  children,
}: {
  id: string;
  title: string;
  ko: string;
  owner: boolean;
  addHref?: string;
  empty: boolean;
  children: React.ReactNode;
}) {
  if (empty && !owner) return null;
  return (
    <section id={id} className="stitch scroll-mt-8 pt-10 first:border-0 first:pt-0">
      <div className="mb-6 flex items-baseline justify-between gap-4">
        <h2 className="text-2xl sm:text-3xl">
          {title} <span className="ml-1 font-myeongjo text-sm text-sepia">{ko}</span>
        </h2>
        {owner && addHref && (
          <Link href={addHref} className="btn-quiet shrink-0">
            + 추가
          </Link>
        )}
      </div>
      {empty ? <p className="text-sm text-tan">아직 등록된 내용이 없어요.</p> : children}
    </section>
  );
}

function ItemList({ items, owner }: { items: CvItem[]; owner: boolean }) {
  return (
    <ul className="space-y-6">
      {items.map((it) => (
        <li key={it.id} className="grid gap-1 sm:grid-cols-[9rem_1fr] sm:gap-6">
          <p className="font-serif italic text-sepia">{it.period}</p>
          <div>
            <h3 className="font-sans text-base font-medium">
              {it.url ? (
                <a href={it.url} target="_blank" rel="noreferrer" className="underline decoration-tan hover:decoration-ink">
                  {it.title}
                </a>
              ) : (
                it.title
              )}
              {owner && (
                <Link href={`/cv/items/${it.id}`} className="btn-quiet ml-3 text-xs font-normal">
                  편집
                </Link>
              )}
            </h3>
            {it.organization && <p className="text-sm text-sepia">{it.organization}</p>}
            {it.description && <Prose text={it.description} className="mt-2 text-sm text-ink/85" />}
          </div>
        </li>
      ))}
    </ul>
  );
}

export default async function CvPage() {
  const [viewer, settings, supabase] = await Promise.all([getViewer(), getSettings(), createClient()]);
  const [{ data: profile }, { data: items }, { data: projects }] = await Promise.all([
    supabase.from("cv_profile").select("*").eq("id", 1).maybeSingle(),
    supabase.from("cv_items").select("*").order("sort_order").order("created_at"),
    supabase.from("projects").select("id, slug, title, period, summary, technologies, media").order("sort_order").order("created_at"),
  ]);
  if (!profile && !viewer.isOwner) return <LockedPage title="My CV" />;
  const p = (profile ?? { about: "", interests: [], contact: {}, pdf_path: null, pdf_name: null, pdf_updated_at: null }) as CvProfile;
  const all = (items ?? []) as CvItem[];
  const by = (s: CvSection) => all.filter((i) => i.section === s);
  const owner = viewer.isOwner;
  const projectList = (projects ?? []) as Pick<Project, "id" | "slug" | "title" | "period" | "summary" | "technologies" | "media">[];
  const contact = p.contact ?? {};
  const contactRows: [string, string, string | null][] = [
    ["Email", contact.email, contact.email ? `mailto:${contact.email}` : null],
    ["GitHub", contact.github, contact.github],
    ["LinkedIn", contact.linkedin, contact.linkedin],
    ["Scholar", contact.scholar, contact.scholar],
    ["Website", contact.website, contact.website],
    ["Location", contact.location, null],
  ].filter((r): r is [string, string, string | null] => Boolean(r[1]));

  return (
    <PageShell
      eyebrow="Chapter III"
      title="My CV"
      width="max-w-5xl"
      subtitle={<p className="font-myeongjo">학업과 전문성에 대한 기록 — 기계공학에서 AI와 로보틱스로.</p>}
      actions={
        <>
          {p.pdf_path && (
            <a href={publicMediaUrl(p.pdf_path)} download={p.pdf_name ?? "CV.pdf"} className="btn">
              CV 내려받기 (PDF)
            </a>
          )}
          {owner && (
            <Link href="/cv/edit" className="btn-ghost">
              프로필 · PDF 편집
            </Link>
          )}
        </>
      }
    >
      {owner && !settings.visibility.cv && (
        <p className="mb-6 text-sm text-wax">지금 이 페이지는 비공개로 설정되어 있어요 (관리 → 공개 범위).</p>
      )}
      <div className="sheet space-y-10 px-6 py-10 sm:px-14 sm:py-14">
        <Section id="about" title="About Me" ko="소개" owner={owner} addHref="/cv/edit" empty={!p.about}>
          <Prose text={p.about} className="max-w-prose text-[1.05rem]" />
        </Section>

        <Section id="education" title="Education" ko="학력" owner={owner} addHref="/cv/items/new?section=education" empty={!by("education").length}>
          <ItemList items={by("education")} owner={owner} />
        </Section>

        <Section id="interests" title="Research Interests" ko="관심 연구 분야" owner={owner} addHref="/cv/edit" empty={!p.interests?.length}>
          <ul className="flex flex-wrap gap-2">
            {p.interests.map((i) => (
              <li key={i} className="rounded-[3px] border border-tan/70 bg-parchment/40 px-3 py-1 font-serif text-lg">
                {i}
              </li>
            ))}
          </ul>
        </Section>

        <Section id="research" title="Research Experience" ko="연구 경험" owner={owner} addHref="/cv/items/new?section=research" empty={!by("research").length}>
          <ItemList items={by("research")} owner={owner} />
        </Section>

        <Section id="projects" title="Projects" ko="프로젝트" owner={owner} addHref="/cv/projects/edit/new" empty={!projectList.length}>
          <ul className="grid gap-5 sm:grid-cols-2">
            {projectList.map((pr) => {
              const cover = pr.media?.find((m) => m.type === "image");
              return (
                <li key={pr.id}>
                  <Link
                    href={`/cv/projects/${encodeURIComponent(pr.slug)}`}
                    className="group block h-full rounded-[3px] border border-tan/50 bg-[#fffdf8] transition hover:-translate-y-0.5 hover:shadow-lift"
                  >
                    {cover && (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={publicMediaUrl(cover.path)} alt="" className="aspect-[16/9] w-full rounded-t-[3px] object-cover" />
                    )}
                    <div className="p-5">
                      <p className="font-serif text-sm italic text-sepia">{pr.period}</p>
                      <h3 className="mt-1 font-sans text-lg font-medium group-hover:underline">{pr.title}</h3>
                      {pr.summary && <p className="mt-2 line-clamp-3 text-sm text-ink/80">{pr.summary}</p>}
                      {pr.technologies?.length > 0 && (
                        <p className="mt-3 flex flex-wrap gap-1.5">
                          {pr.technologies.slice(0, 6).map((t) => (
                            <span key={t} className="chip">
                              {t}
                            </span>
                          ))}
                        </p>
                      )}
                    </div>
                  </Link>
                </li>
              );
            })}
          </ul>
        </Section>

        <Section id="skills" title="Technical Skills" ko="기술" owner={owner} addHref="/cv/items/new?section=skills" empty={!by("skills").length}>
          <dl className="grid gap-3 sm:grid-cols-[10rem_1fr]">
            {by("skills").map((s) => (
              <div key={s.id} className="contents">
                <dt className="font-serif italic text-sepia">{s.organization || "—"}</dt>
                <dd>
                  {s.title}
                  {s.period && <span className="ml-2 text-xs text-tan">{s.period}</span>}
                  {owner && (
                    <Link href={`/cv/items/${s.id}`} className="btn-quiet ml-3 text-xs">
                      편집
                    </Link>
                  )}
                </dd>
              </div>
            ))}
          </dl>
        </Section>

        <Section id="publications" title="Publications" ko="논문 · 발표" owner={owner} addHref="/cv/items/new?section=publications" empty={!by("publications").length}>
          <ItemList items={by("publications")} owner={owner} />
        </Section>

        <Section id="awards" title="Awards & Achievements" ko="수상 · 성과" owner={owner} addHref="/cv/items/new?section=awards" empty={!by("awards").length}>
          <ItemList items={by("awards")} owner={owner} />
        </Section>

        <Section id="download" title="CV Download" ko="이력서" owner={owner} addHref="/cv/edit" empty={!p.pdf_path}>
          {p.pdf_path && (
            <p>
              <a href={publicMediaUrl(p.pdf_path)} download={p.pdf_name ?? "CV.pdf"} className="underline">
                {p.pdf_name ?? "CV.pdf"}
              </a>
              {p.pdf_updated_at && <span className="ml-3 text-sm text-tan">{formatDate(p.pdf_updated_at, settings.timezone)} 업데이트</span>}
            </p>
          )}
        </Section>

        <Section id="contact" title="Contact" ko="연락처" owner={owner} addHref="/cv/edit" empty={!contactRows.length}>
          <dl className="grid gap-2 sm:grid-cols-[8rem_1fr]">
            {contactRows.map(([label, value, href]) => (
              <div key={label} className="contents">
                <dt className="font-serif italic text-sepia">{label}</dt>
                <dd className="break-all">
                  {href ? (
                    <a href={href} target="_blank" rel="noreferrer" className="underline decoration-tan">
                      {value}
                    </a>
                  ) : (
                    value
                  )}
                </dd>
              </div>
            ))}
          </dl>
        </Section>
      </div>
    </PageShell>
  );
}
