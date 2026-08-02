import type { Metadata } from "next";
import { notFound } from "next/navigation";
import AuthorProfile from "@/components/AuthorProfile";
import JsonLd from "@/components/JsonLd";
import { getArticlesByAuthor, getAuthorBySlug } from "@/lib/content";
import {
  paginatedCanonical,
  paginatedTitle,
  parsePageParam,
} from "@/lib/seo";
import { absoluteUrl } from "@/lib/site";
import { breadcrumbJsonLd, profilePageJsonLd } from "@/lib/structuredData";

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
  const author = await getAuthorBySlug(slug);
  if (!author || !author.isColumnist) return {};

  const basePath = `/colunista/${author.slug}`;
  const baseTitle = author.seoTitle || `${author.name} - Coluna`;
  const title = paginatedTitle(baseTitle, page);
  const description =
    author.seoDescription ?? author.bio ?? `Colunas de ${author.name} no PoderSE.`;
  const canonical = paginatedCanonical(basePath, page);
  const image = author.socialImage?.src || author.photo?.src;
  const imageUrl = image ? absoluteUrl(image) : undefined;

  return {
    title,
    description,
    alternates: { canonical },
    openGraph: {
      type: "profile",
      title: `${title} | PoderSE`,
      description,
      url: canonical,
      images: imageUrl ? [{ url: imageUrl, alt: author.name }] : undefined,
    },
    twitter: {
      card: "summary_large_image",
      title: `${title} | PoderSE`,
      description,
      images: imageUrl ? [imageUrl] : undefined,
    },
  };
}

export default async function ColunistaPage({ params, searchParams }: Props) {
  const [{ slug }, { page: pageParam }] = await Promise.all([
    params,
    searchParams,
  ]);
  const page = parsePageParam(pageParam);

  const author = await getAuthorBySlug(slug);
  if (!author || !author.isColumnist) notFound();

  const { articles, totalPages, totalDocs } = await getArticlesByAuthor(
    slug,
    page
  );
  if (articles.length === 0 && page > 1) notFound();

  const basePath = `/colunista/${author.slug}`;

  return (
    <>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@graph": [
            profilePageJsonLd(author, basePath),
            breadcrumbJsonLd([
              { label: "Início", href: "/" },
              { label: "Colunista" },
              { label: author.name, href: basePath },
            ]),
          ],
        }}
      />
      <AuthorProfile
        author={author}
        articles={articles}
        page={page}
        totalPages={totalPages}
        totalDocs={totalDocs}
        basePath={basePath}
      />
    </>
  );
}
