import Image from "next/image";
import Link from "next/link";
import { formatReadingTime } from "@/lib/format";
import type { Article } from "@/lib/types";

interface Props {
  hero: Article;
  related: Article[];
}

function Kicker({ article }: { article: Article }) {
  if (!article.categoryName) return null;
  return (
    <Link
      href={`/editoria/${article.categorySlug}`}
      className="text-xs font-bold uppercase tracking-widest text-brand hover:text-brand-dark"
    >
      {article.categoryName}
    </Link>
  );
}

export default function HeroManchete({ hero, related }: Props) {
  return (
    <section className="grid gap-6 lg:grid-cols-3">
      {/* Manchete principal */}
      <article className="lg:col-span-2">
        <Link
          href={`/noticia/${hero.slug}`}
          className="relative block aspect-video overflow-hidden bg-neutral-100"
        >
          <Image
            src={hero.image.src}
            alt={hero.image.alt}
            fill
            priority
            sizes="(max-width: 1024px) 100vw, 768px"
            className="object-cover"
          />
        </Link>
        <div className="mt-3">
          <Kicker article={hero} />
          <h1 className="mt-1 font-serif font-black text-3xl sm:text-4xl leading-tight">
            <Link
              href={`/noticia/${hero.slug}`}
              className="hover:text-brand transition-colors"
            >
              {hero.title}
            </Link>
          </h1>
          <p className="mt-2 text-muted text-base sm:text-lg leading-relaxed">
            {hero.subtitle}
          </p>
          <p className="mt-3 text-xs font-bold uppercase tracking-widest text-muted">
            {formatReadingTime(hero.readingTimeMinutes)}
          </p>
        </div>
      </article>

      {/* Relacionadas */}
      <div className="lg:border-l lg:border-rule lg:pl-6 flex flex-col divide-y divide-rule">
        {related.map((article) => (
          <article key={article.slug} className="py-4 first:pt-0 last:pb-0">
            <Kicker article={article} />
            <h2 className="mt-1 font-serif font-bold text-xl leading-snug">
              <Link
                href={`/noticia/${article.slug}`}
                className="hover:text-brand transition-colors"
              >
                {article.title}
              </Link>
            </h2>
            <p className="mt-2 text-xs text-muted">
              {formatReadingTime(article.readingTimeMinutes)}
            </p>
          </article>
        ))}
      </div>
    </section>
  );
}
