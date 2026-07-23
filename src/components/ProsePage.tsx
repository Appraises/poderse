import Link from "next/link";

// Moldura padrão das páginas institucionais (Sobre, Privacidade, etc.).
export default function ProsePage({
  eyebrow,
  title,
  intro,
  updatedAt,
  children,
}: {
  eyebrow?: string;
  title: string;
  intro?: string;
  updatedAt?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="mx-auto max-w-3xl px-4 py-10">
      <nav className="text-xs text-muted mb-4" aria-label="Trilha de navegação">
        <Link href="/" className="hover:text-brand">
          Início
        </Link>
        <span className="mx-1.5">›</span>
        <span>{title}</span>
      </nav>

      <header className="border-b-2 border-foreground pb-4 mb-6">
        {eyebrow && (
          <p className="text-xs font-bold uppercase tracking-widest text-brand">
            {eyebrow}
          </p>
        )}
        <h1 className="mt-1 font-serif font-black text-3xl sm:text-4xl">
          {title}
        </h1>
        {intro && <p className="mt-3 text-lg text-muted leading-relaxed">{intro}</p>}
        {updatedAt && (
          <p className="mt-3 text-xs text-muted">
            Última atualização: {updatedAt}
          </p>
        )}
      </header>

      <div className="rich-text">{children}</div>
    </div>
  );
}
