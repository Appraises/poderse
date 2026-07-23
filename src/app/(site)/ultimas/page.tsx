import type { Metadata } from "next";
import AdSlot from "@/components/AdSlot";
import CardNoticia from "@/components/CardNoticia";
import Pagination from "@/components/Pagination";
import { searchArticles } from "@/lib/content";

export const metadata: Metadata = {
  title: "Últimas notícias",
  description: "As últimas notícias publicadas pelo PoderSE.",
  alternates: { canonical: "/ultimas" },
};

interface Props {
  searchParams: Promise<{ page?: string }>;
}

export default async function UltimasPage({ searchParams }: Props) {
  const { page: pageParam } = await searchParams;
  const page = Math.max(1, Number(pageParam) || 1);
  const result = await searchArticles({ page, limit: 12 });

  return (
    <div className="mx-auto max-w-4xl px-4 py-8">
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
