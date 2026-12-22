export function SetupNotice() {
  return (
    <main className="mx-auto max-w-2xl px-6 py-20">
      <div className="sheet p-8 sm:p-12">
        <p className="eyebrow">Before the first page</p>
        <h1 className="mt-2 text-3xl">Supabase 연결이 필요합니다</h1>
        <p className="mt-6 text-sepia">
          이 다이어리는 기록을 브라우저가 아닌 데이터베이스에 보관합니다. 아직 Supabase 환경 변수가 설정되지 않아
          어떤 기능도 동작하지 않는 상태입니다.
        </p>
        <ol className="mt-6 list-decimal space-y-2 pl-5 text-sm">
          <li>
            <code>.env.example</code>을 <code>.env.local</code>로 복사하고 <code>NEXT_PUBLIC_SUPABASE_URL</code>,{" "}
            <code>NEXT_PUBLIC_SUPABASE_ANON_KEY</code>를 입력합니다.
          </li>
          <li>
            Supabase SQL Editor에서 <code>supabase/migrations</code>의 SQL 두 개를 순서대로 실행합니다.
          </li>
          <li>개발 서버를 다시 시작합니다. 자세한 내용은 README를 참고하세요.</li>
        </ol>
      </div>
    </main>
  );
}
