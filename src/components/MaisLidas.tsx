import Link from "next/link";
import type { Article } from "@/lib/types";

export default function MaisLidas({ articles }: { articles: Article[] }) {
  return (
    <section aria-labelledby="mais-lidas">
      <h2
        id="mais-lidas"
        className="flex items-center gap-3 border-b-2 border-foreground pb-2 mb-1"
      >
        <span className="bg-brand w-2 h-5" aria-hidden />
        <span className="text-sm font-black uppercase tracking-widest">
          Mais lidas
        </span>
      </h2>
      <ol className="divide-y divide-rule">
        {articles.map((article, i) => (
          <li key={article.slug} className="flex gap-4 py-3">
            <span className="font-serif font-black text-3xl text-brand leading-none w-8 shrink-0">
              {i + 1}
            </span>
            <h3 className="font-serif font-bold text-[15px] leading-snug">
              <Link
                href={`/noticia/${article.slug}`}
                className="hover:text-brand transition-colors"
              >
                {article.title}
              </Link>
            </h3>
          </li>
        ))}
      </ol>
    </section>
  );
}
