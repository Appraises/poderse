import Link from "next/link";

export default function NotFound() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-20 text-center">
      <p className="font-serif font-black text-6xl text-brand">404</p>
      <h1 className="mt-4 font-serif font-black text-2xl sm:text-3xl">
        Página não encontrada
      </h1>
      <p className="mt-3 text-muted">
        O conteúdo que você procura pode ter sido movido ou não existe mais.
      </p>
      <div className="mt-8 flex flex-wrap items-center justify-center gap-3 text-sm font-bold">
        <Link
          href="/"
          className="bg-brand hover:bg-brand-dark text-white uppercase tracking-wide px-5 py-2.5 transition-colors"
        >
          Voltar à home
        </Link>
        <Link
          href="/busca"
          className="border border-rule hover:border-brand uppercase tracking-wide px-5 py-2.5 transition-colors"
        >
          Buscar no site
        </Link>
      </div>
    </div>
  );
}
