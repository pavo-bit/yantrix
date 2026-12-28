export function EditorialHeader({ title, subtitle }: { title: string; subtitle?: string }) {
  return (
    <div className="mb-8">
      <h1 className="font-serif text-3xl font-light text-white tracking-wide">{title}</h1>
      {subtitle && <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-white/40 mt-3">{subtitle}</p>}
    </div>
  );
}
