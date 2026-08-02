import type { Metadata } from "next";
import AdSlot from "@/components/AdSlot";
import Breadcrumbs from "@/components/Breadcrumbs";
import CardNoticia from "@/components/CardNoticia";
import JsonLd from "@/components/JsonLd";
import Pagination from "@/components/Pagination";
import { searchArticles } from "@/lib/content";
import {
  paginatedCanonical,
  paginatedTitle,
  parsePageParam,
} from "@/lib/seo";
import { breadcrumbJsonLd, collectionPageJsonLd } from "@/lib/structuredData";

interface Props {
  searchParams: Promise<{ page?: string }>;
}

export async function generateMetadata({
  searchParams,
}: Props): Promise<Metadata> {
  const { page: pageParam } = await searchParams;
  const page = parsePageParam(pageParam);
  const title = paginatedTitle("Últimas notícias", page);
  const description = "As últimas notícias publicadas pelo PoderSE.";
  const canonical = paginatedCanonical("/ultimas", page);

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

export default async function UltimasPage({ searchParams }: Props) {
  const { page: pageParam } = await searchParams;
  const page = parsePageParam(pageParam);
  const result = await searchArticles({ page, limit: 12 });
  const crumbs = [
    { label: "Início", href: "/" },
    { label: "Últimas notícias" },
  ];

  return (
    <div className="mx-auto max-w-4xl px-4 py-8">
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@graph": [
            collectionPageJsonLd({
              name: "Últimas notícias",
              description: "As últimas notícias publicadas pelo PoderSE.",
              path: "/ultimas",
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
          Tempo real
        </p>
        <h1 className="mt-1 font-serif font-black text-3xl sm:text-4xl">
          Últimas notícias
        </h1>
      </header>

      <AdSlot slot="listing-leaderboard" format="leaderboard" />

      <div className="mt-6 divide-y divide-rule border-t border-rule">
        {result.articles.map((article) => (
          <CardNoticia key={article.slug} article={article} variant="list" />
        ))}
      </div>

      <div className="mt-6">
        <Pagination basePath="/ultimas" page={page} totalPages={result.totalPages} />
      </div>
    </div>
  );
}
