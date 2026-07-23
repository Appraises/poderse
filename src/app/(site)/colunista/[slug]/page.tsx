import type { Metadata } from "next";
import { notFound } from "next/navigation";
import AuthorProfile from "@/components/AuthorProfile";
import { getArticlesByAuthor, getAuthorBySlug } from "@/lib/content";

interface Props {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ page?: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const author = await getAuthorBySlug(slug);
  if (!author || !author.isColumnist) return {};
  return {
    title: `${author.name} — Coluna`,
    description: author.bio ?? `Colunas de ${author.name} no PoderSE.`,
    alternates: { canonical: `/colunista/${author.slug}` },
    openGraph: {
      type: "profile",
      title: `${author.name} | Colunista do PoderSE`,
      description: author.bio ?? `Colunas de ${author.name} no PoderSE.`,
      url: `/colunista/${author.slug}`,
    },
  };
}

export default async function ColunistaPage({ params, searchParams }: Props) {
  const { slug } = await params;
  const { page: pageParam } = await searchParams;
  const page = Math.max(1, Number(pageParam) || 1);

  const author = await getAuthorBySlug(slug);
  // Só quem é colunista tem página de colunista.
  if (!author || !author.isColumnist) notFound();

  const { articles, totalPages, totalDocs } = await getArticlesByAuthor(
    slug,
    page
  );
  if (articles.length === 0 && page > 1) notFound();

  return (
    <AuthorProfile
      author={author}
      articles={articles}
      page={page}
      totalPages={totalPages}
      totalDocs={totalDocs}
      basePath={`/colunista/${author.slug}`}
    />
  );
}
