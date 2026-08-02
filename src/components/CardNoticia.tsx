import Image from "next/image";
import Link from "next/link";
import type { Article } from "@/lib/types";
import { formatReadingTime, formatShort } from "@/lib/format";

interface Props {
  article: Article;
  variant?: "featured" | "list" | "compact";
}

function Kicker({ article }: { article: Article }) {
  if (!article.categoryName) return null;
  return (
    <Link
      href={`/editoria/${article.categorySlug}`}
      className="text-[11px] font-bold uppercase tracking-widest text-brand hover:text-brand-dark"
    >
      {article.categoryName}
    </Link>
  );
}

export default function CardNoticia({ article, variant = "featured" }: Props) {
  const href = `/noticia/${article.slug}`;

  if (variant === "compact") {
    return (
      <article className="py-3">
        <Kicker article={article} />
        <h3 className="mt-1 font-serif font-bold text-base leading-snug">
          <Link href={href} className="hover:text-brand transition-colors">
            {article.title}
          </Link>
        </h3>
        <p className="mt-1 text-xs text-muted">
          <time>{formatShort(article.publishedAt)}</time>
          <span aria-hidden="true"> - </span>
          <span>{formatReadingTime(article.readingTimeMinutes)}</span>
        </p>
      </article>
    );
  }

  if (variant === "list") {
    return (
      <article className="flex gap-3 py-3">
        <Link
          href={href}
          className="relative shrink-0 w-24 h-16 sm:w-28 sm:h-[74px] overflow-hidden bg-neutral-100"
        >
          <Image
            src={article.image.src}
            alt={article.image.alt}
            fill
            sizes="112px"
            className="object-cover"
          />
        </Link>
        <div className="min-w-0">
          <Kicker article={article} />
          <h3 className="mt-0.5 font-serif font-bold text-[15px] leading-snug">
            <Link href={href} className="hover:text-brand transition-colors">
              {article.title}
            </Link>
          </h3>
          <p className="mt-1 text-xs text-muted">
            <time>{formatShort(article.publishedAt)}</time>
            <span aria-hidden="true"> - </span>
            <span>{formatReadingTime(article.readingTimeMinutes)}</span>
          </p>
        </div>
      </article>
    );
  }

  return (
    <article>
      <Link
        href={href}
        className="relative block aspect-video overflow-hidden bg-neutral-100"
      >
        <Image
          src={article.image.src}
          alt={article.image.alt}
          fill
          sizes="(max-width: 640px) 100vw, 300px"
          className="object-cover hover:scale-[1.02] transition-transform duration-300"
        />
      </Link>
      <div className="mt-2">
        <Kicker article={article} />
        <h3 className="mt-1 font-serif font-bold text-lg leading-snug">
          <Link href={href} className="hover:text-brand transition-colors">
            {article.title}
          </Link>
        </h3>
        <p className="mt-1 text-xs text-muted">
          <time>{formatShort(article.publishedAt)}</time>
          <span aria-hidden="true"> - </span>
          <span>{formatReadingTime(article.readingTimeMinutes)}</span>
        </p>
      </div>
    </article>
  );
}
