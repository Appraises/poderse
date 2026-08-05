import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { draftMode } from "next/headers";
import { notFound } from "next/navigation";
import AdSlot from "@/components/AdSlot";
import ArticleBody from "@/components/ArticleBody";
import CardNoticia from "@/components/CardNoticia";
import JsonLd from "@/components/JsonLd";
import RegisterView from "@/components/RegisterView";
import ShareButtons from "@/components/ShareButtons";
import {
  getAllArticles,
  getArticleBySlug,
  getRelatedArticles,
} from "@/lib/content";
import { formatDateTime, formatReadingTime } from "@/lib/format";
import {
  absoluteUrl,
  SITE_NAME,
  SITE_SOCIAL_IMAGE_PATH,
} from "@/lib/site";
import { slugify } from "@/lib/slug";

export const revalidate = 60;

interface Props {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  const articles = await getAllArticles();
  return articles.map((article) => ({ slug: article.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const article = await getArticleBySlug(slug);
  if (!article) return {};
  const path = `/noticia/${article.slug}`;
  const canonical = absoluteUrl(path);
  // Campos de SEO por matéria sobrescrevem o padrão (título/linha fina/imagem).
  const metaTitle = article.metaTitle || article.title;
  const metaDescription = article.metaDescription || article.subtitle;
  const ogImage = absoluteUrl(
    article.ogImage || article.image.src || SITE_SOCIAL_IMAGE_PATH
  );
  return {
    title: metaTitle,
    description: metaDescription,
    alternates: { canonical },
    openGraph: {
      type: "article",
      url: canonical,
      title: metaTitle,
      description: metaDescription,
      publishedTime: article.publishedAt,
      modifiedTime: article.updatedAt,
      authors: [article.author],
      section: article.categoryName,
      tags: article.tags,
      images: [{ url: ogImage, alt: article.image.alt }],
    },
    twitter: {
      card: "summary_large_image",
      title: metaTitle,
      description: metaDescription,
      images: [ogImage],
    },
  };
}

export default async function NoticiaPage({ params }: Props) {
  const { slug } = await params;
  const { isEnabled: isDraft } = await draftMode();
  const article = await getArticleBySlug(slug, { draft: isDraft });
  if (!article) notFound();

  const related = await getRelatedArticles(article);
  const articleUrl = absoluteUrl(`/noticia/${article.slug}`);

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      {isDraft && (
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3 border border-amber-500 bg-amber-50 px-4 py-2 text-sm text-amber-900">
          <span className="font-bold">
            Pré-visualização de rascunho — não visível ao público.
          </span>
          <a
            href={`/exit-preview?slug=${article.slug}`}
            className="font-bold underline hover:text-amber-700"
          >
            Sair da pré-visualização
          </a>
        </div>
      )}
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@graph": [
            {
              "@type": "NewsArticle",
              "@id": `${articleUrl}#article`,
              mainEntityOfPage: articleUrl,
              headline: article.title,
              description: article.subtitle,
              image: [
                absoluteUrl(article.image.src || SITE_SOCIAL_IMAGE_PATH),
              ],
              datePublished: article.publishedAt,
              dateModified: article.updatedAt,
              timeRequired: `PT${article.readingTimeMinutes}M`,
              author: {
                "@type": "Person",
                name: article.author,
                ...(article.authorSlug
                  ? { url: absoluteUrl(`/autor/${article.authorSlug}`) }
                  : {}),
              },
              publisher: {
                "@type": "NewsMediaOrganization",
                name: SITE_NAME,
                url: absoluteUrl("/"),
                logo: {
                  "@type": "ImageObject",
                  url: absoluteUrl("/brand/poderse-selo-512.png"),
                },
              },
              articleSection: article.categoryName,
              keywords: article.tags.join(", "),
              inLanguage: "pt-BR",
            },
            {
              "@type": "BreadcrumbList",
              itemListElement: [
                {
                  "@type": "ListItem",
                  position: 1,
                  name: "Início",
                  item: absoluteUrl("/"),
                },
                {
                  "@type": "ListItem",
                  position: 2,
                  name: article.categoryName,
                  item: absoluteUrl(`/editoria/${article.categorySlug}`),
                },
                {
                  "@type": "ListItem",
                  position: 3,
                  name: article.title,
                  item: articleUrl,
                },
              ],
            },
          ],
        }}
      />

      <RegisterView slug={article.slug} />

      <article className="mx-auto max-w-3xl">
        {/* Breadcrumb */}
        <nav className="text-xs text-muted" aria-label="Trilha de navegação">
          <Link href="/" className="hover:text-brand">
            Início
          </Link>
          {article.categoryName && (
            <>
              <span className="mx-1.5">›</span>
              <Link
                href={`/editoria/${article.categorySlug}`}
                className="font-bold uppercase tracking-widest text-brand"
              >
                {article.categoryName}
              </Link>
            </>
          )}
        </nav>

        <h1 className="mt-3 font-serif font-black text-3xl sm:text-[40px] sm:leading-[1.15] leading-tight">
          {article.title}
        </h1>
        <p className="mt-4 text-lg text-muted leading-relaxed">
          {article.subtitle}
        </p>

        <div className="mt-5 pb-5 border-b border-rule flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div className="text-sm">
            <p className="font-bold">
              Por{" "}
              {article.authorSlug ? (
                <Link
                  href={`/autor/${article.authorSlug}`}
                  className="hover:text-brand"
                >
                  {article.author}
                </Link>
              ) : (
                article.author
              )}
            </p>
            <p className="text-muted text-xs">
              <time>Publicado em {formatDateTime(article.publishedAt)}</time>
              <span aria-hidden="true"> - </span>
              <span>{formatReadingTime(article.readingTimeMinutes)}</span>
            </p>
          </div>
          <ShareButtons title={article.title} />
        </div>

        <figure className="mt-6">
          <div className="relative aspect-video overflow-hidden bg-neutral-100">
            <Image
              src={article.image.src}
              alt={article.image.alt}
              fill
              priority
              sizes="(max-width: 768px) 100vw, 768px"
              className="object-cover"
            />
          </div>
          <figcaption className="mt-2 text-xs text-muted">
            {article.image.caption}{" "}
            <span className="text-neutral-400">
              (Foto: {article.image.credit})
            </span>
          </figcaption>
        </figure>

        <div className="mt-8">
          <ArticleBody data={article.body} />
        </div>

        {/* Tags */}
        <div className="mt-8 flex flex-wrap gap-2">
          {article.tags.map((tag) => (
            <Link
              key={tag}
              href={`/tag/${slugify(tag)}`}
              className="border border-rule px-3 py-1 text-xs font-bold text-muted hover:border-brand hover:text-brand transition-colors"
            >
              {tag}
            </Link>
          ))}
        </div>

        <div className="mt-8">
          <AdSlot slot="article-leaderboard" format="leaderboard" />
        </div>
      </article>

      {/* Leia também */}
      <section className="mx-auto max-w-3xl mt-12">
        <h2 className="flex items-center gap-3 border-b-2 border-foreground pb-2 mb-5">
          <span className="bg-brand w-2 h-5" aria-hidden />
          <span className="text-sm font-black uppercase tracking-widest">
            Leia também
          </span>
        </h2>
        <div className="grid gap-5 sm:grid-cols-3">
          {related.map((relatedArticle) => (
            <CardNoticia key={relatedArticle.slug} article={relatedArticle} />
          ))}
        </div>
      </section>
    </div>
  );
}
