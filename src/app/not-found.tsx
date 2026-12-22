import Link from "next/link";

export default function NotFound() {
  return (
    <main className="mx-auto max-w-xl px-6 py-24 text-center">
      <p className="font-hand text-4xl text-sepia">찢겨 나간 페이지인가 봐요.</p>
      <p className="mt-4 text-sm text-tan">찾는 페이지가 없거나, 볼 수 있는 권한이 없어요.</p>
      <Link href="/" className="btn mt-8">
        Home으로
      </Link>
    </main>
  );
}
