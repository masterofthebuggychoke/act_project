import { PageShell } from "@/components/PageShell";
import { ActionForm, Field, SubmitButton } from "@/components/forms";
import { MediaUploader } from "@/components/MediaUploader";
import { requireOwner } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { publicMediaUrl } from "@/lib/storage";
import type { CvProfile } from "@/lib/types";
import { saveProfile } from "../actions";

export const metadata = { title: "CV 프로필 편집" };

export default async function EditProfile() {
  await requireOwner("/cv/edit");
  const supabase = await createClient();
  const { data } = await supabase.from("cv_profile").select("*").eq("id", 1).single();
  const p = data as CvProfile;
  const c = p.contact ?? {};
  return (
    <PageShell eyebrow="My CV" title="프로필 · PDF 편집" back={{ href: "/cv", label: "My CV" }} width="max-w-3xl">
      <ActionForm action={saveProfile} className="sheet space-y-6 px-6 py-10 sm:px-12">
        <Field label="About Me">
          <textarea name="about" defaultValue={p.about} rows={8} className="input" />
        </Field>
        <Field label="Research Interests" hint="한 줄에 하나씩 적어주세요.">
          <textarea name="interests" defaultValue={p.interests.join("\n")} rows={6} className="input" />
        </Field>
        <fieldset className="grid gap-4 sm:grid-cols-2">
          <legend className="label mb-3">Contact</legend>
          {(["email", "github", "linkedin", "scholar", "website", "location"] as const).map((k) => (
            <Field key={k} label={k[0].toUpperCase() + k.slice(1)}>
              <input
                name={`contact_${k}`}
                defaultValue={c[k] ?? ""}
                className="input"
                placeholder={k === "email" || k === "location" ? "" : "https://"}
              />
            </Field>
          ))}
        </fieldset>
        <div className="space-y-3">
          <span className="label">CV PDF</span>
          <MediaUploader
            name="pdf"
            bucket="public-media"
            folder="cv"
            accept="application/pdf"
            multiple={false}
            label={p.pdf_path ? "다른 PDF로 바꾸기" : "PDF 올리기"}
            initial={p.pdf_path ? [{ path: p.pdf_path, url: publicMediaUrl(p.pdf_path) }] : []}
          />
          <Field label="내려받을 때 파일 이름">
            <input name="pdf_name" defaultValue={p.pdf_name ?? "CV.pdf"} className="input" />
          </Field>
          <p className="text-xs text-tan">
            CV PDF는 공개 저장소(public-media)에 올라가며, 주소를 아는 사람은 내려받을 수 있습니다.
          </p>
        </div>
        <div className="flex justify-end">
          <SubmitButton>저장</SubmitButton>
        </div>
      </ActionForm>
    </PageShell>
  );
}
