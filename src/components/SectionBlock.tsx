import Link from "next/link";
import type { Article, Category } from "@/lib/types";
import CardNoticia from "./CardNoticia";

interface Props {
  category: Category;
  articles: Article[];
}

export default function SectionBlock({ category, articles }: Props) {
  if (articles.length === 0) return null;
  const [first, ...rest] = articles;

  return (
    <section id={category.slug} className="scroll-mt-16">
      <h2 className="flex items-center gap-3 border-b-2 border-foreground pb-2 mb-4">
        <span className="bg-brand w-2 h-5" aria-hidden />
        <span className="text-sm font-black uppercase tracking-widest">
          {category.name}
        </span>
        <Link
          href={`/editoria/${category.slug}`}
          className="ml-auto text-xs font-bold text-muted hover:text-brand transition-colors"
        >
          Ver tudo →
        </Link>
      </h2>
      <div className="grid gap-5 sm:grid-cols-2">
        <CardNoticia article={first} variant="featured" />
        <div className="divide-y divide-rule">
          {rest.map((article) => (
            <CardNoticia key={article.slug} article={article} variant="list" />
          ))}
        </div>
      </div>
    </section>
  );
}
