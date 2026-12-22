"use client";

export default function Error({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <main className="mx-auto max-w-xl px-6 py-24 text-center">
      <p className="font-hand text-4xl text-sepia">잉크가 번졌어요.</p>
      <p className="mt-4 text-sm text-tan">문제가 생겨 이 페이지를 펼치지 못했어요. {error.digest && `(${error.digest})`}</p>
      <button onClick={reset} className="btn mt-8">
        다시 시도
      </button>
    </main>
  );
}
