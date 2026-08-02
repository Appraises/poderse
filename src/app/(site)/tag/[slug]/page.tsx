import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Breadcrumbs from "@/components/Breadcrumbs";
import CardNoticia from "@/components/CardNoticia";
import JsonLd from "@/components/JsonLd";
import Pagination from "@/components/Pagination";
import { getArticlesByTag } from "@/lib/content";
import {
  paginatedCanonical,
  paginatedTitle,
  parsePageParam,
} from "@/lib/seo";
import { absoluteUrl } from "@/lib/site";
import {
  breadcrumbJsonLd,
  collectionPageJsonLd,
  tagDescription,
} from "@/lib/structuredData";

interface Props {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ page?: string }>;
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
  const data = await getArticlesByTag(slug, 1);
  if (!data) return {};

  const baseTitle = data.tag.seoTitle || `Tag: ${data.tag.name}`;
  const title = paginatedTitle(baseTitle, page);
  const description = data.tag.seoDescription ?? tagDescription(data.tag);
  const canonical = paginatedCanonical(`/tag/${data.tag.slug}`, page);
  const image = data.tag.socialImage?.src
    ? absoluteUrl(data.tag.socialImage.src)
    : undefined;

  return {
    title,
    description,
    alternates: { canonical },
    openGraph: {
      title: `${title} | PoderSE`,
      description,
      url: canonical,
      images: image ? [{ url: image, alt: data.tag.name }] : undefined,
    },
    twitter: {
      card: "summary_large_image",
      title: `${title} | PoderSE`,
      description,
      images: image ? [image] : undefined,
    },
  };
}

export default async function TagPage({ params, searchParams }: Props) {
  const [{ slug }, { page: pageParam }] = await Promise.all([
    params,
    searchParams,
  ]);
  const page = parsePageParam(pageParam);

  const data = await getArticlesByTag(slug, page);
  if (!data) notFound();
  const { tag, result } = data;
  if (result.articles.length === 0 && page > 1) notFound();

  const description = tagDescription(tag);
  const path = `/tag/${tag.slug}`;
  const crumbs = [
    { label: "Início", href: "/" },
    { label: "Tags", href: "/busca" },
    { label: tag.name },
  ];

  return (
    <div className="mx-auto max-w-3xl px-4 py-8">
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@graph": [
            collectionPageJsonLd({
              name: `Tag: ${tag.name}`,
              description,
              path,
            }),
            breadcrumbJsonLd(crumbs),
          ],
        }}
      />
      <header className="border-b-2 border-foreground pb-4 mb-6">
        <Breadcrumbs items={crumbs} />
        <p className="mt-4 text-xs font-bold uppercase tracking-widest text-brand">
          Tag
        </p>
        <h1 className="mt-1 font-serif font-black text-3xl sm:text-4xl">
          {tag.name}
        </h1>
        {tag.description && (
          <p className="mt-2 text-muted max-w-2xl">{tag.description}</p>
        )}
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
          basePath={`/tag/${tag.slug}`}
          page={page}
          totalPages={result.totalPages}
        />
      </div>
    </div>
  );
}
