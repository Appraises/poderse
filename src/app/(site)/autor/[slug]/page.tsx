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
  if (!author) return {};
  return {
    title: author.name,
    description: author.bio ?? `Matérias de ${author.name} no PoderSE.`,
    alternates: { canonical: `/autor/${author.slug}` },
    openGraph: {
      type: "profile",
      title: `${author.name} | PoderSE`,
      description: author.bio ?? `Matérias de ${author.name} no PoderSE.`,
      url: `/autor/${author.slug}`,
    },
  };
}

export default async function AutorPage({ params, searchParams }: Props) {
  const { slug } = await params;
  const { page: pageParam } = await searchParams;
  const page = Math.max(1, Number(pageParam) || 1);

  const author = await getAuthorBySlug(slug);
  if (!author) notFound();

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
      basePath={`/autor/${author.slug}`}
    />
  );
}
