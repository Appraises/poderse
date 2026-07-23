import Link from "next/link";
import type { Columnist } from "@/lib/types";

export default function Colunistas({ columnists }: { columnists: Columnist[] }) {
  return (
    <section className="bg-neutral-50 border-y border-rule">
      <div className="mx-auto max-w-6xl px-4 py-8">
        <h2 className="flex items-center gap-3 pb-4">
          <span className="bg-brand w-2 h-5" aria-hidden />
          <span className="text-sm font-black uppercase tracking-widest">
            Colunistas
          </span>
        </h2>
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {columnists.map((columnist) => {
            const title = (
              <span className="font-serif italic text-[15px] leading-snug">
                “{columnist.latestTitle}”
              </span>
            );
            return (
              <article key={columnist.slug} className="flex gap-3">
                <Link
                  href={`/colunista/${columnist.slug}`}
                  className={`${columnist.avatarClass} shrink-0 w-12 h-12 rounded-full text-white font-bold flex items-center justify-center`}
                  aria-label={`Coluna de ${columnist.name}`}
                >
                  {columnist.initials}
                </Link>
                <div>
                  <h3 className="font-bold text-sm">
                    <Link
                      href={`/colunista/${columnist.slug}`}
                      className="hover:text-brand transition-colors"
                    >
                      {columnist.name}
                    </Link>
                  </h3>
                  <p className="text-xs text-muted">{columnist.role}</p>
                  <p className="mt-1.5">
                    {columnist.latestSlug ? (
                      <Link
                        href={`/noticia/${columnist.latestSlug}`}
                        className="hover:text-brand transition-colors"
                      >
                        {title}
                      </Link>
                    ) : (
                      <Link
                        href={`/colunista/${columnist.slug}`}
                        className="hover:text-brand transition-colors"
                      >
                        {title}
                      </Link>
                    )}
                  </p>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
