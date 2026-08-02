import Image from "next/image";
import Breadcrumbs from "@/components/Breadcrumbs";
import CardNoticia from "@/components/CardNoticia";
import Pagination from "@/components/Pagination";
import type { Article, Author } from "@/lib/types";

export default function AuthorProfile({
  author,
  articles,
  page,
  totalPages,
  totalDocs,
  basePath,
}: {
  author: Author;
  articles: Article[];
  page: number;
  totalPages: number;
  totalDocs: number;
  basePath: string;
}) {
  const kind = author.isColumnist ? "Colunista" : "Autor";

  return (
    <div className="mx-auto max-w-4xl px-4 py-8">
      <div className="mb-4">
        <Breadcrumbs
          items={[
            { label: "Início", href: "/" },
            { label: kind },
            { label: author.name },
          ]}
        />
      </div>
      <header className="border-b-2 border-foreground pb-6 mb-6 flex flex-col sm:flex-row gap-5 sm:items-center">
        {author.photo?.src ? (
          <Image
            src={author.photo.src}
            alt={author.photo.alt || author.name}
            width={96}
            height={96}
            className="shrink-0 w-24 h-24 rounded-full object-cover"
          />
        ) : (
          <span
            className={`${author.avatarClass} shrink-0 w-24 h-24 rounded-full text-white text-2xl font-bold flex items-center justify-center`}
            aria-hidden
          >
            {author.initials}
          </span>
        )}
        <div>
          <p className="text-xs font-bold uppercase tracking-widest text-brand">
            {kind}
          </p>
          <h1 className="mt-1 font-serif font-black text-3xl sm:text-4xl">
            {author.name}
          </h1>
          <p className="mt-1 text-muted">{author.role}</p>
          {author.bio && (
            <p className="mt-3 text-sm leading-relaxed max-w-xl">{author.bio}</p>
          )}
          {author.email && (
            <a
              href={`mailto:${author.email}`}
              className="mt-2 inline-block text-sm text-brand hover:text-brand-dark"
            >
              {author.email}
            </a>
          )}
        </div>
      </header>

      <h2 className="flex items-center gap-3 pb-3">
        <span className="bg-brand w-2 h-5" aria-hidden />
        <span className="text-sm font-black uppercase tracking-widest">
          {author.isColumnist ? "Colunas" : "Matérias"}
        </span>
        <span className="text-xs text-muted font-normal normal-case tracking-normal">
          ({totalDocs})
        </span>
      </h2>

      {articles.length === 0 ? (
        <p className="text-muted py-10">
          Nenhuma publicação de {author.name} por aqui ainda.
        </p>
      ) : (
        <>
          <div className="divide-y divide-rule border-t border-rule">
            {articles.map((article) => (
              <CardNoticia key={article.slug} article={article} variant="list" />
            ))}
          </div>
          <div className="mt-6">
            <Pagination
              basePath={basePath}
              page={page}
              totalPages={totalPages}
            />
          </div>
        </>
      )}
    </div>
  );
}
