import type { Metadata } from "next";
import { notFound } from "next/navigation";
import CardNoticia from "@/components/CardNoticia";
import Pagination from "@/components/Pagination";
import { getArticlesByTag } from "@/lib/content";

interface Props {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ page?: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const data = await getArticlesByTag(slug, 1);
  if (!data) return {};
  return {
    title: `Tag: ${data.tag}`,
    description: `Matérias marcadas com "${data.tag}" na cobertura política de Sergipe.`,
    alternates: { canonical: `/tag/${slug}` },
  };
}

export default async function TagPage({ params, searchParams }: Props) {
  const { slug } = await params;
  const { page: pageParam } = await searchParams;
  const page = Math.max(1, Number(pageParam) || 1);

  const data = await getArticlesByTag(slug, page);
  if (!data) notFound();
  const { tag, result } = data;
  if (result.articles.length === 0 && page > 1) notFound();

  return (
    <div className="mx-auto max-w-3xl px-4 py-8">
      <header className="border-b-2 border-foreground pb-4 mb-6">
        <p className="text-xs font-bold uppercase tracking-widest text-brand">
          Tag
        </p>
        <h1 className="mt-1 font-serif font-black text-3xl sm:text-4xl">{tag}</h1>
        <p className="mt-2 text-xs text-muted">
          {result.totalDocs} matéria{result.totalDocs === 1 ? "" : "s"}
        </p>
      </header>

      <div className="divide-y divide-rule border-t border-rule">
        {result.articles.map((article) => (
          <CardNoticia key={article.slug} article={article} variant="list" />
        ))}
      </div>

      <div className="mt-6">
        <Pagination
          basePath={`/tag/${slug}`}
          page={page}
          totalPages={result.totalPages}
        />
      </div>
    </div>
  );
}
