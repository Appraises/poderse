import type { Metadata } from "next";
import { notFound } from "next/navigation";
import CardNoticia from "@/components/CardNoticia";
import Pagination from "@/components/Pagination";
import { getArticlesByDateRange } from "@/lib/content";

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

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { year, month } = await params;
  const range = monthRange(year, month);
  if (!range) return {};
  return {
    title: `Arquivo de ${range.label}`,
    description: `Matérias publicadas em ${range.label} no PoderSE.`,
    alternates: { canonical: `/arquivo/${year}/${month}` },
  };
}

export default async function ArquivoMesPage({ params, searchParams }: Props) {
  const { year, month } = await params;
  const { page: pageParam } = await searchParams;
  const page = Math.max(1, Number(pageParam) || 1);
  const range = monthRange(year, month);
  if (!range) notFound();

  const result = await getArticlesByDateRange(range.start, range.end, page, 12);
  if (result.articles.length === 0 && page > 1) notFound();

  return (
    <div className="mx-auto max-w-4xl px-4 py-8">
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
