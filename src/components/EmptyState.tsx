export function EmptyState({ title, children }: { title: string; children?: React.ReactNode }) {
  return (
    <div className="sheet sheet-lined px-8 py-14 text-center">
      <p className="font-hand text-3xl text-sepia">{title}</p>
      {children && <div className="mt-5 text-sm text-sepia">{children}</div>}
    </div>
  );
}
