import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Breadcrumbs from "@/components/Breadcrumbs";
import CardNoticia from "@/components/CardNoticia";
import JsonLd from "@/components/JsonLd";
import Pagination from "@/components/Pagination";
import { getArticlesByDateRange } from "@/lib/content";
import {
  paginatedCanonical,
  paginatedTitle,
  parsePageParam,
} from "@/lib/seo";
import { breadcrumbJsonLd, collectionPageJsonLd } from "@/lib/structuredData";

interface Props {
  params: Promise<{ year: string; month: string }>;
  searchParams: Promise<{ page?: string }>;
}

function monthRange(year: string, month: string) {
  const monthNumber = Number(month);
  if (!/^\d{4}$/.test(year) || monthNumber < 1 || monthNumber > 12) {
    return null;
  }
  const start = `${year}-${String(monthNumber).padStart(2, "0")}-01T00:00:00-03:00`;
  const next = monthNumber === 12 ? 1 : monthNumber + 1;
  const nextYear = monthNumber === 12 ? Number(year) + 1 : Number(year);
  const end = `${nextYear}-${String(next).padStart(2, "0")}-01T00:00:00-03:00`;
  const label = new Intl.DateTimeFormat("pt-BR", {
    month: "long",
    year: "numeric",
    timeZone: "America/Maceio",
  }).format(new Date(start));
  return { start, end, label };
}

export async function generateMetadata({
  params,
  searchParams,
}: Props): Promise<Metadata> {
  const [{ year, month }, { page: pageParam }] = await Promise.all([
    params,
    searchParams,
  ]);
  const range = monthRange(year, month);
  if (!range) return {};

  const page = parsePageParam(pageParam);
  const basePath = `/arquivo/${year}/${month}`;
  const title = paginatedTitle(`Arquivo de ${range.label}`, page);
  const description = `Matérias publicadas em ${range.label} no PoderSE.`;
  const canonical = paginatedCanonical(basePath, page);

  return {
    title,
    description,
    alternates: { canonical },
    openGraph: {
      title: `${title} | PoderSE`,
      description,
      url: canonical,
    },
    twitter: {
      card: "summary_large_image",
      title: `${title} | PoderSE`,
      description,
    },
  };
}

export default async function ArquivoMesPage({ params, searchParams }: Props) {
  const [{ year, month }, { page: pageParam }] = await Promise.all([
    params,
    searchParams,
  ]);
  const page = parsePageParam(pageParam);
  const range = monthRange(year, month);
  if (!range) notFound();

  const result = await getArticlesByDateRange(range.start, range.end, page, 12);
  if (result.articles.length === 0 && page > 1) notFound();
  const path = `/arquivo/${year}/${month}`;
  const description = `Matérias publicadas em ${range.label} no PoderSE.`;
  const crumbs = [
    { label: "Início", href: "/" },
    { label: "Arquivo", href: "/arquivo" },
    { label: year, href: `/arquivo/${year}` },
    { label: range.label },
  ];

  return (
    <div className="mx-auto max-w-4xl px-4 py-8">
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@graph": [
            collectionPageJsonLd({
              name: `Arquivo de ${range.label}`,
              description,
              path,
            }),
            breadcrumbJsonLd(crumbs),
          ],
        }}
      />
      <div className="mb-4">
        <Breadcrumbs items={crumbs} />
      </div>
      <header className="border-b-2 border-foreground pb-4 mb-6">
        <p className="text-xs font-bold uppercase tracking-widest text-brand">
          Arquivo
        </p>
        <h1 className="mt-1 font-serif font-black text-3xl sm:text-4xl capitalize">
          {range.label}
        </h1>
        <p className="mt-2 text-xs text-muted">
          {result.totalDocs} matéria{result.totalDocs === 1 ? "" : "s"}
        </p>
      </header>

      {result.articles.length === 0 ? (
        <p className="text-muted py-10">Nenhuma matéria neste mês.</p>
      ) : (
        <>
          <div className="divide-y divide-rule border-t border-rule">
            {result.articles.map((article) => (
              <CardNoticia key={article.slug} article={article} variant="list" />
            ))}
          </div>
          <div className="mt-6">
            <Pagination
              basePath={`/arquivo/${year}/${month}`}
              page={page}
              totalPages={result.totalPages}
            />
          </div>
        </>
      )}
    </div>
  );
}
