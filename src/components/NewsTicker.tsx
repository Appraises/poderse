import Link from "next/link";
import type { Article } from "@/lib/types";

export default function NewsTicker({ articles }: { articles: Article[] }) {
  const items = [...articles, ...articles];

  return (
    <div className="bg-brand text-white overflow-hidden">
      <div className="mx-auto max-w-6xl flex items-stretch">
        <span className="shrink-0 bg-brand-dark px-4 py-2 text-xs font-black uppercase tracking-widest flex items-center">
          Últimas
        </span>
        <div className="relative flex-1 overflow-hidden">
          <ul className="animate-ticker flex w-max items-center gap-8 px-6 py-2 text-sm whitespace-nowrap">
            {items.map((article, i) => (
              <li key={`${article.slug}-${i}`} className="flex items-center gap-8">
                <Link
                  href={`/noticia/${article.slug}`}
                  className="hover:underline underline-offset-2"
                >
                  {article.title}
                </Link>
                <span aria-hidden className="text-red-300">
                  ●
                </span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
