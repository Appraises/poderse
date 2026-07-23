import type { Metadata } from "next";
import CardNoticia from "@/components/CardNoticia";
import Pagination from "@/components/Pagination";
import {
  getAuthors,
  getCategories,
  getTags,
  searchArticles,
} from "@/lib/content";
import { slugify } from "@/lib/slug";

export const metadata: Metadata = {
  title: "Busca",
  description: "Busque notícias da política sergipana no PoderSE.",
  robots: { index: false },
};

interface Props {
  searchParams: Promise<{
    q?: string;
    page?: string;
    editoria?: string;
    autor?: string;
    tag?: string;
    de?: string;
    ate?: string;
    ordem?: "newest" | "oldest";
  }>;
}

export default async function BuscaPage({ searchParams }: Props) {
  const params = await searchParams;
  const q = (params.q ?? "").trim();
  const page = Math.max(1, Number(params.page) || 1);
  const hasFilters = Boolean(
    q || params.editoria || params.autor || params.tag || params.de || params.ate
  );

  const [categories, authors, tags] = await Promise.all([
    getCategories(),
    getAuthors(),
    getTags(),
  ]);

  const result = hasFilters
    ? await searchArticles({
        q,
        page,
        category: params.editoria,
        author: params.autor,
        tag: params.tag,
        from: params.de,
        to: params.ate,
        sort: params.ordem ?? "newest",
      })
    : null;

  const extraQuery = {
    ...(q ? { q } : {}),
    ...(params.editoria ? { editoria: params.editoria } : {}),
    ...(params.autor ? { autor: params.autor } : {}),
    ...(params.tag ? { tag: params.tag } : {}),
    ...(params.de ? { de: params.de } : {}),
    ...(params.ate ? { ate: params.ate } : {}),
    ...(params.ordem ? { ordem: params.ordem } : {}),
  };

  return (
    <div className="mx-auto max-w-5xl px-4 py-8">
      <header className="border-b-2 border-foreground pb-4 mb-6">
        <h1 className="font-serif font-black text-3xl">Busca</h1>
        <form
          action="/busca"
          method="get"
          role="search"
          className="mt-4 grid gap-3 md:grid-cols-6"
        >
          <label className="md:col-span-2">
            <span className="sr-only">Buscar notícias</span>
            <input
              type="search"
              name="q"
              defaultValue={q}
              placeholder="Tema, político, município..."
              className="w-full border border-rule px-3 py-2 text-sm focus:outline-none focus:border-brand"
            />
          </label>
          <select
            name="editoria"
            defaultValue={params.editoria ?? ""}
            className="border border-rule px-3 py-2 text-sm bg-white"
            aria-label="Filtrar por editoria"
          >
            <option value="">Todas editorias</option>
            {categories.map((category) => (
              <option key={category.slug} value={category.slug}>
                {category.name}
              </option>
            ))}
          </select>
          <select
            name="autor"
            defaultValue={params.autor ?? ""}
            className="border border-rule px-3 py-2 text-sm bg-white"
            aria-label="Filtrar por autor"
          >
            <option value="">Todos autores</option>
            {authors.map((author) => (
              <option key={author.slug} value={author.slug}>
                {author.name}
              </option>
            ))}
          </select>
          <select
            name="tag"
            defaultValue={params.tag ?? ""}
            className="border border-rule px-3 py-2 text-sm bg-white"
            aria-label="Filtrar por tag"
          >
            <option value="">Todas tags</option>
            {tags.map((tag) => (
              <option key={tag} value={slugify(tag)}>
                {tag}
              </option>
            ))}
          </select>
          <select
            name="ordem"
            defaultValue={params.ordem ?? "newest"}
            className="border border-rule px-3 py-2 text-sm bg-white"
            aria-label="Ordenação"
          >
            <option value="newest">Mais recentes</option>
            <option value="oldest">Mais antigas</option>
          </select>
          <label>
            <span className="block text-[11px] font-bold uppercase tracking-widest text-muted mb-1">
              De
            </span>
            <input
              type="date"
              name="de"
              defaultValue={params.de ?? ""}
              className="w-full border border-rule px-3 py-2 text-sm"
            />
          </label>
          <label>
            <span className="block text-[11px] font-bold uppercase tracking-widest text-muted mb-1">
              Até
            </span>
            <input
              type="date"
              name="ate"
              defaultValue={params.ate ?? ""}
              className="w-full border border-rule px-3 py-2 text-sm"
            />
          </label>
          <button
            type="submit"
            className="md:col-span-4 bg-brand hover:bg-brand-dark text-white text-sm font-bold uppercase tracking-wide px-5 py-2 transition-colors"
          >
            Buscar
          </button>
        </form>
        {result && (
          <p className="mt-3 text-sm text-muted" aria-live="polite">
            {result.totalDocs === 0
              ? "Nenhum resultado encontrado."
              : `${result.totalDocs} resultado${
                  result.totalDocs === 1 ? "" : "s"
                } encontrado${result.totalDocs === 1 ? "" : "s"}.`}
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
              extraQuery={extraQuery}
            />
          </div>
        </>
      )}

      {result && result.articles.length === 0 && (
        <p className="text-muted py-8">
          Tente remover algum filtro ou buscar por outro termo.
        </p>
      )}

      {!result && (
        <p className="text-muted py-8">
          Digite um termo ou use os filtros para pesquisar no arquivo do PoderSE.
        </p>
      )}
    </div>
  );
}
