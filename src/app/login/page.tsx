import { ActionForm, Field, SubmitButton } from "@/components/forms";
import { signIn } from "./actions";

export const metadata = { title: "Login" };

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ next?: string; error?: string }> }) {
  const { next = "/", error } = await searchParams;
  return (
    <main className="mx-auto max-w-md px-6 py-16">
      <div className="sheet px-8 py-12">
        <p className="eyebrow">Only for the keeper of this diary</p>
        <h1 className="mt-2 text-3xl">다이어리 열기</h1>
        {error === "not-owner" && (
          <p className="mt-4 text-sm text-wax">
            로그인은 되었지만 이 다이어리의 주인으로 등록된 계정이 아닙니다. README의 ‘주인 계정 등록’을 확인하세요.
          </p>
        )}
        <ActionForm action={signIn} className="mt-8 space-y-5">
          <input type="hidden" name="next" value={next} />
          <Field label="이메일">
            <input name="email" type="email" required autoComplete="email" className="input" />
          </Field>
          <Field label="비밀번호">
            <input name="password" type="password" required autoComplete="current-password" className="input" />
          </Field>
          <SubmitButton pendingText="여는 중…" className="btn w-full">
            열기
          </SubmitButton>
        </ActionForm>
      </div>
    </main>
  );
}
