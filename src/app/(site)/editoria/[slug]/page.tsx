import type { Metadata } from "next";
import { notFound } from "next/navigation";
import AdSlot from "@/components/AdSlot";
import CardNoticia from "@/components/CardNoticia";
import MaisLidas from "@/components/MaisLidas";
import Newsletter from "@/components/Newsletter";
import Pagination from "@/components/Pagination";
import {
  getArticlesByCategory,
  getCategories,
  getCategoryBySlug,
  getMostRead,
} from "@/lib/content";

interface Props {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ page?: string }>;
}

export async function generateStaticParams() {
  const categories = await getCategories();
  return categories.map((category) => ({ slug: category.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const category = await getCategoryBySlug(slug);
  if (!category) return {};
  return {
    title: category.name,
    description:
      category.description ??
      `Últimas notícias de ${category.name} na política de Sergipe.`,
    alternates: { canonical: `/editoria/${category.slug}` },
    openGraph: {
      title: `${category.name} | PoderSE`,
      description:
        category.description ??
        `Últimas notícias de ${category.name} na política de Sergipe.`,
      url: `/editoria/${category.slug}`,
    },
  };
}

export default async function EditoriaPage({ params, searchParams }: Props) {
  const { slug } = await params;
  const { page: pageParam } = await searchParams;
  const page = Math.max(1, Number(pageParam) || 1);

  const category = await getCategoryBySlug(slug);
  if (!category) notFound();

  const [{ articles, totalPages, totalDocs }, mostRead] = await Promise.all([
    getArticlesByCategory(slug, page),
    getMostRead(),
  ]);
  if (articles.length === 0 && page > 1) notFound();

  const [first, ...rest] = articles;

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <header className="border-b-2 border-foreground pb-4 mb-6">
        <p className="text-xs font-bold uppercase tracking-widest text-brand">
          Editoria
        </p>
        <h1 className="mt-1 font-serif font-black text-3xl sm:text-4xl">
          {category.name}
        </h1>
        {category.description && (
          <p className="mt-2 text-muted max-w-2xl">{category.description}</p>
        )}
        <p className="mt-2 text-xs text-muted">
          {totalDocs} matéria{totalDocs === 1 ? "" : "s"}
        </p>
      </header>

      <div className="grid gap-10 lg:grid-cols-3">
        <div className="lg:col-span-2">
          {articles.length === 0 ? (
            <p className="text-muted py-12">
              Nenhuma matéria publicada nesta editoria ainda.
            </p>
          ) : (
            <>
              {first && <CardNoticia article={first} variant="featured" />}
              <div className="mt-4 divide-y divide-rule border-t border-rule">
                {rest.map((article) => (
                  <CardNoticia
                    key={article.slug}
                    article={article}
                    variant="list"
                  />
                ))}
              </div>
              <div className="mt-6">
                <Pagination
                  basePath={`/editoria/${category.slug}`}
                  page={page}
                  totalPages={totalPages}
                />
              </div>
            </>
          )}
        </div>
        <aside className="space-y-8">
          <MaisLidas articles={mostRead} />
          <AdSlot slot="category-sidebar-rectangle" format="rectangle" />
          <Newsletter />
        </aside>
      </div>
    </div>
  );
}
