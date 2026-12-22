import Link from "next/link";

export function PageShell({
  eyebrow,
  title,
  subtitle,
  back = { href: "/", label: "Home" },
  actions,
  width = "max-w-4xl",
  children,
}: {
  eyebrow?: string;
  title: string;
  subtitle?: React.ReactNode;
  back?: { href: string; label: string } | null;
  actions?: React.ReactNode;
  width?: string;
  children: React.ReactNode;
}) {
  return (
    <main className={`mx-auto ${width} px-5 pb-24 pt-4 sm:px-8`}>
      {back && (
        <Link href={back.href} className="btn-quiet inline-flex items-center gap-1">
          <span aria-hidden>←</span> {back.label}
        </Link>
      )}
      <header className="mb-10 mt-6 flex flex-col gap-4 sm:mb-14 sm:flex-row sm:items-end sm:justify-between">
        <div>
          {eyebrow && <p className="eyebrow text-base">{eyebrow}</p>}
          <h1 className="mt-1 text-4xl sm:text-5xl">{title}</h1>
          {subtitle && <div className="mt-3 max-w-prose text-sepia">{subtitle}</div>}
        </div>
        {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
      </header>
      {children}
    </main>
  );
}
