import type { Metadata } from "next";
import { notFound } from "next/navigation";
import AdSlot from "@/components/AdSlot";
import Breadcrumbs from "@/components/Breadcrumbs";
import CardNoticia from "@/components/CardNoticia";
import JsonLd from "@/components/JsonLd";
import MaisLidas from "@/components/MaisLidas";
import Newsletter from "@/components/Newsletter";
import Pagination from "@/components/Pagination";
import {
  getArticlesByCategory,
  getCategories,
  getCategoryBySlug,
  getMostRead,
} from "@/lib/content";
import {
  paginatedCanonical,
  paginatedTitle,
  parsePageParam,
} from "@/lib/seo";
import { absoluteUrl } from "@/lib/site";
import {
  breadcrumbJsonLd,
  categoryDescription,
  collectionPageJsonLd,
} from "@/lib/structuredData";

interface Props {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ page?: string }>;
}

export async function generateStaticParams() {
  const categories = await getCategories();
  return categories.map((category) => ({ slug: category.slug }));
}

export async function generateMetadata({
  params,
  searchParams,
}: Props): Promise<Metadata> {
  const [{ slug }, { page: pageParam }] = await Promise.all([
    params,
    searchParams,
  ]);
  const page = parsePageParam(pageParam);
  const category = await getCategoryBySlug(slug);
  if (!category) return {};

  const basePath = `/editoria/${category.slug}`;
  const title = paginatedTitle(category.seoTitle || category.name, page);
  const description =
    category.seoDescription ??
    category.description ??
    `Últimas notícias de ${category.name} na política de Sergipe.`;
  const canonical = paginatedCanonical(basePath, page);
  const image = category.socialImage?.src
    ? absoluteUrl(category.socialImage.src)
    : undefined;

  return {
    title,
    description,
    alternates: { canonical },
    openGraph: {
      title: `${title} | PoderSE`,
      description,
      url: canonical,
      images: image ? [{ url: image, alt: category.name }] : undefined,
    },
    twitter: {
      card: "summary_large_image",
      title: `${title} | PoderSE`,
      description,
      images: image ? [image] : undefined,
    },
  };
}

export default async function EditoriaPage({ params, searchParams }: Props) {
  const [{ slug }, { page: pageParam }] = await Promise.all([
    params,
    searchParams,
  ]);
  const page = parsePageParam(pageParam);

  const category = await getCategoryBySlug(slug);
  if (!category) notFound();

  const [{ articles, totalPages, totalDocs }, mostRead] = await Promise.all([
    getArticlesByCategory(slug, page),
    getMostRead(),
  ]);
  if (articles.length === 0 && page > 1) notFound();

  const [first, ...rest] = articles;
  const basePath = `/editoria/${category.slug}`;
  const description = categoryDescription(category);

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@graph": [
            collectionPageJsonLd({
              name: category.name,
              description,
              path: basePath,
            }),
            breadcrumbJsonLd([
              { label: "Início", href: "/" },
              { label: "Editorias" },
              { label: category.name, href: basePath },
            ]),
          ],
        }}
      />
      <div className="mb-4">
        <Breadcrumbs
          items={[
            { label: "Início", href: "/" },
            { label: "Editorias" },
            { label: category.name },
          ]}
        />
      </div>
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
