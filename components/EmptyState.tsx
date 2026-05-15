import Link from "next/link";

interface Props {
  title: string;
  description?: string;
  cta?: { href: string; label: string };
}

export default function EmptyState({ title, description, cta }: Props) {
  return (
    <div className="glass rounded-xl p-8 text-center animate-fadeUp">
      <div className="mx-auto h-12 w-12 rounded-full bg-gradient-to-br from-accent/30 to-accent2/30 border border-white/10 flex items-center justify-center text-white animate-floaty">
        <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
          <circle cx="12" cy="12" r="9" />
          <path d="M8 12h8M12 8v8" />
        </svg>
      </div>
      <h3 className="mt-4 text-lg font-semibold text-white">{title}</h3>
      {description && <p className="mt-1 text-sm text-white/65 max-w-md mx-auto">{description}</p>}
      {cta && (
        <Link
          href={cta.href}
          className="inline-flex mt-5 items-center gap-2 px-4 py-2 rounded-lg bg-gradient-to-r from-accent to-accent2 text-white text-sm font-medium shadow-glow hover:brightness-110 transition"
        >
          {cta.label}
          <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M5 12h14M13 5l7 7-7 7" /></svg>
        </Link>
      )}
    </div>
  );
}
