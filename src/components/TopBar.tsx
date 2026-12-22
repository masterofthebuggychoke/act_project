import Link from "next/link";
import { getViewer } from "@/lib/auth";
import { getSettings } from "@/lib/settings";
import { signOut } from "@/app/login/actions";

export async function TopBar() {
  const [settings, viewer] = await Promise.all([getSettings(), getViewer()]);
  return (
    <header className="mx-auto flex max-w-6xl items-center justify-between px-5 py-4 text-sm sm:px-8">
      <Link href="/" className="font-serif text-lg italic text-ink/90 hover:text-ink">
        {settings.site_title}
      </Link>
      <nav className="flex items-center gap-4 text-sepia">
        {viewer.isOwner ? (
          <>
            <Link href="/admin" className="hover:text-ink">
              관리
            </Link>
            <form action={signOut}>
              <button className="hover:text-ink">로그아웃</button>
            </form>
          </>
        ) : viewer.user ? (
          <form action={signOut}>
            <button className="hover:text-ink">로그아웃</button>
          </form>
        ) : (
          <Link href="/login" className="hover:text-ink">
            열쇠
          </Link>
        )}
      </nav>
    </header>
  );
}
