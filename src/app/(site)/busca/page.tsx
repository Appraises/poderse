import type { Metadata } from "next";
import Link from "next/link";
import Breadcrumbs from "@/components/Breadcrumbs";
import CardNoticia from "@/components/CardNoticia";
import JsonLd from "@/components/JsonLd";
import Pagination from "@/components/Pagination";
import {
  getAuthors,
  getCategories,
  getTags,
  searchArticles,
} from "@/lib/content";
import { parsePageParam } from "@/lib/seo";
import { absoluteUrl } from "@/lib/site";
import { breadcrumbJsonLd, collectionPageJsonLd } from "@/lib/structuredData";
import { slugify } from "@/lib/slug";
import type { SearchSort } from "@/lib/search";

export const metadata: Metadata = {
  title: "Busca",
  description: "Busque notícias da política sergipana no PoderSE.",
  robots: { index: false },
  alternates: { canonical: absoluteUrl("/busca") },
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
    ordem?: SearchSort;
  }>;
}

const SORTS: { label: string; value: SearchSort }[] = [
  { label: "Relevância", value: "relevance" },
  { label: "Mais recentes", value: "newest" },
  { label: "Mais antigas", value: "oldest" },
  { label: "Mais lidas", value: "most-read" },
];

function cleanSort(value: unknown): SearchSort {
  return SORTS.some((sort) => sort.value === value)
    ? (value as SearchSort)
    : "relevance";
}

function queryWithout(
  params: Record<string, string | undefined>,
  remove: string
): string {
  const next = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (key !== remove && value) next.set(key, value);
  }
  const query = next.toString();
  return query ? `/busca?${query}` : "/busca";
}

export default async function BuscaPage({ searchParams }: Props) {
  const params = await searchParams;
  const q = (params.q ?? "").trim();
  const page = parsePageParam(params.page);
  const ordem = cleanSort(params.ordem);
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
        sort: ordem,
      })
    : null;

  const extraQuery = {
    ...(q ? { q } : {}),
    ...(params.editoria ? { editoria: params.editoria } : {}),
    ...(params.autor ? { autor: params.autor } : {}),
    ...(params.tag ? { tag: params.tag } : {}),
    ...(params.de ? { de: params.de } : {}),
    ...(params.ate ? { ate: params.ate } : {}),
    ...(ordem !== "relevance" ? { ordem } : {}),
  };
  const activeParams = { ...extraQuery, ordem };
  const activeFilters = [
    q ? { key: "q", label: `Busca: ${q}` } : null,
    params.editoria
      ? {
          key: "editoria",
          label:
            categories.find((category) => category.slug === params.editoria)?.name ??
            params.editoria,
        }
      : null,
    params.autor
      ? {
          key: "autor",
          label: authors.find((author) => author.slug === params.autor)?.name ?? params.autor,
        }
      : null,
    params.tag
      ? {
          key: "tag",
          label: tags.find((tag) => slugify(tag) === params.tag) ?? params.tag,
        }
      : null,
    params.de ? { key: "de", label: `De ${params.de}` } : null,
    params.ate ? { key: "ate", label: `Até ${params.ate}` } : null,
  ].filter((item): item is { key: string; label: string } => Boolean(item));
  const crumbs = [
    { label: "Início", href: "/" },
    { label: "Busca" },
  ];

  return (
    <div className="mx-auto max-w-5xl px-4 py-8">
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@graph": [
            collectionPageJsonLd({
              name: "Busca",
              description: "Resultados de busca no PoderSE.",
              path: "/busca",
            }),
            breadcrumbJsonLd(crumbs),
          ],
        }}
      />
      <header className="border-b-2 border-foreground pb-4 mb-6">
        <Breadcrumbs items={crumbs} />
        <h1 className="mt-4 font-serif font-black text-3xl">Busca</h1>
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
            defaultValue={ordem}
            className="border border-rule px-3 py-2 text-sm bg-white"
            aria-label="Ordenação"
          >
            {SORTS.map((sort) => (
              <option key={sort.value} value={sort.value}>
                {sort.label}
              </option>
            ))}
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

        {activeFilters.length > 0 && (
          <div className="mt-4 flex flex-wrap items-center gap-2">
            {activeFilters.map((filter) => (
              <Link
                key={filter.key}
                href={queryWithout(activeParams, filter.key)}
                className="border border-rule px-3 py-1 text-xs font-bold text-muted hover:border-brand hover:text-brand"
              >
                {filter.label} ×
              </Link>
            ))}
            <Link
              href="/busca"
              className="px-3 py-1 text-xs font-bold text-brand hover:text-brand-dark"
            >
              Limpar filtros
            </Link>
          </div>
        )}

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
              <CardNoticia key={article.slug} article={article} variant="list" />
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
        <div className="border border-rule bg-neutral-50 px-5 py-8 text-sm text-muted">
          Nenhuma matéria bate com estes filtros. Remova um filtro ou tente um
          termo mais amplo.
        </div>
      )}

      {!result && (
        <div className="border border-rule bg-neutral-50 px-5 py-8 text-sm text-muted">
          Digite um termo ou combine filtros para pesquisar no arquivo do
          PoderSE.
        </div>
      )}
    </div>
  );
}
