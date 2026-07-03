import type { Metadata } from "next";
import CardNoticia from "@/components/CardNoticia";
import Pagination from "@/components/Pagination";
import { searchArticles } from "@/lib/content";

export const metadata: Metadata = {
  title: "Busca",
  description: "Busque notícias da política sergipana no PoderSE.",
  robots: { index: false },
};

interface Props {
  searchParams: Promise<{ q?: string; page?: string }>;
}

export default async function BuscaPage({ searchParams }: Props) {
  const { q: rawQuery, page: pageParam } = await searchParams;
  const q = (rawQuery ?? "").trim();
  const page = Math.max(1, Number(pageParam) || 1);

  const result = q ? await searchArticles(q, page) : null;

  return (
    <div className="mx-auto max-w-3xl px-4 py-8">
      <header className="border-b-2 border-foreground pb-4 mb-6">
        <h1 className="font-serif font-black text-3xl">Busca</h1>
        <form action="/busca" method="get" role="search" className="mt-4 flex">
          <label htmlFor="busca-page" className="sr-only">
            Buscar notícias
          </label>
          <input
            id="busca-page"
            type="search"
            name="q"
            defaultValue={q}
            required
            placeholder="Busque por tema, político, município…"
            className="flex-1 border border-rule border-r-0 px-3 py-2 text-sm focus:outline-none focus:border-brand"
          />
          <button
            type="submit"
            className="bg-brand hover:bg-brand-dark text-white text-sm font-bold uppercase tracking-wide px-5 transition-colors"
          >
            Buscar
          </button>
        </form>
        {result && (
          <p className="mt-3 text-sm text-muted" aria-live="polite">
            {result.totalDocs === 0
              ? `Nenhum resultado para “${q}”.`
              : `${result.totalDocs} resultado${
                  result.totalDocs === 1 ? "" : "s"
                } para “${q}”`}
          </p>
        )}
      </header>

      {result && result.articles.length > 0 && (
        <>
          <div className="divide-y divide-rule">
            {result.articles.map((article) => (
              <CardNoticia
                key={article.slug}
                article={article}
                variant="list"
              />
            ))}
          </div>
          <div className="mt-6">
            <Pagination
              basePath="/busca"
              page={page}
              totalPages={result.totalPages}
              extraQuery={{ q }}
            />
          </div>
        </>
      )}

      {result && result.articles.length === 0 && (
        <p className="text-muted py-8">
          Tente outros termos — por exemplo, o nome de um município, de uma
          editoria ou de um órgão público.
        </p>
      )}

      {!result && (
        <p className="text-muted py-8">
          Digite acima o que você procura na cobertura política de Sergipe.
        </p>
      )}
    </div>
  );
}
