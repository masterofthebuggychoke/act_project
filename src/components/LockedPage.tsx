import Link from "next/link";

export function LockedPage({ title }: { title: string }) {
  return (
    <main className="mx-auto max-w-xl px-6 py-24 text-center">
      <div className="sheet px-8 py-14">
        <div className="mx-auto mb-6 grid h-14 w-14 place-items-center rounded-full border border-tan text-2xl text-sepia">
          ⚿
        </div>
        <h1 className="text-3xl">{title}</h1>
        <p className="mt-4 text-sepia">이 페이지는 다이어리 주인만 펼쳐볼 수 있어요.</p>
        <div className="mt-8 flex justify-center gap-3">
          <Link href="/" className="btn-ghost">
            Home
          </Link>
          <Link href="/login" className="btn">
            로그인
          </Link>
        </div>
      </div>
    </main>
  );
}
