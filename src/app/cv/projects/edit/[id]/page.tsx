import { notFound } from "next/navigation";
import { randomUUID } from "crypto";
import { PageShell } from "@/components/PageShell";
import { ActionForm, Field, InlineAction, SubmitButton, VisibilityField } from "@/components/forms";
import { MediaUploader } from "@/components/MediaUploader";
import { requireOwner } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { publicMediaUrl } from "@/lib/storage";
import type { Project } from "@/lib/types";
import { deleteProject, saveProject } from "../../../actions";

export default async function EditProject({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  await requireOwner(`/cv/projects/edit/${id}`);
  let p: Partial<Project> = { visibility: "inherit", sort_order: 0, technologies: [], links: [], media: [] };
  if (id !== "new") {
    const supabase = await createClient();
    const { data } = await supabase.from("projects").select("*").eq("id", id).maybeSingle();
    if (!data) notFound();
    p = data;
  }
  const folder = `projects/${p.id ?? randomUUID()}`;
  const area = (name: keyof Project, label: string, rows = 5, hint?: string) => (
    <Field label={label} hint={hint}>
      <textarea name={name} defaultValue={String(p[name] ?? "")} rows={rows} className="input" />
    </Field>
  );
  return (
    <PageShell eyebrow="My CV · Project" title={id === "new" ? "새 프로젝트" : "프로젝트 편집"} back={{ href: "/cv#projects", label: "My CV" }} width="max-w-3xl">
      <ActionForm action={saveProject} className="sheet space-y-6 px-6 py-10 sm:px-12">
        {p.id && <input type="hidden" name="id" value={p.id} />}
        <Field label="프로젝트 제목">
          <input name="title" defaultValue={p.title} required className="input text-lg" />
        </Field>
        <div className="grid gap-6 sm:grid-cols-3">
          <Field label="진행 기간">
            <input name="period" defaultValue={p.period} className="input" placeholder="2025.03 – 2025.08" />
          </Field>
          <Field label="주소(slug)" hint="비우면 제목으로 만들어요.">
            <input name="slug" defaultValue={p.slug} className="input" />
          </Field>
          <Field label="순서">
            <input name="sort_order" type="number" defaultValue={p.sort_order} className="input" />
          </Field>
        </div>
        {area("summary", "한 줄 소개", 2)}
        {area("purpose", "연구 · 프로젝트의 목적")}
        {area("problem", "문제 정의")}
        {area("approach", "접근 방법", 7)}
        <Field label="사용한 기술" hint="쉼표나 줄바꿈으로 구분">
          <textarea name="technologies" defaultValue={(p.technologies ?? []).join(", ")} rows={2} className="input" />
        </Field>
        {area("results", "주요 결과", 6)}
        {area("learnings", "배운 점", 5)}
        <Field label="링크" hint="한 줄에 하나: 이름 | https://주소   (예: GitHub | https://github.com/…)">
          <textarea
            name="links"
            defaultValue={(p.links ?? []).map((l) => `${l.label} | ${l.url}`).join("\n")}
            rows={3}
            className="input"
          />
        </Field>
        <div>
          <span className="label">이미지 · 영상</span>
          <MediaUploader
            name="media"
            bucket="public-media"
            folder={folder}
            accept="image/*,video/*"
            label="이미지·영상 올리기"
            initial={(p.media ?? []).map((m) => ({ path: m.path, url: publicMediaUrl(m.path) }))}
          />
        </div>
        <VisibilityField value={p.visibility} />
        <div className="flex justify-end">
          <SubmitButton>저장</SubmitButton>
        </div>
      </ActionForm>
      {p.id && (
        <div className="mt-4 text-right">
          <InlineAction action={deleteProject} fields={{ id: p.id }} confirm="이 프로젝트와 올린 파일을 지울까요?">
            프로젝트 지우기
          </InlineAction>
        </div>
      )}
    </PageShell>
  );
}
