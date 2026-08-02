import type { MetadataRoute } from "next";
import {
  countPublishedArticles,
  getArticleSitemapPage,
  getArchiveMonths,
  getAuthors,
  getCategories,
  getTags,
} from "@/lib/content";
import { slugify } from "@/lib/slug";
import { absoluteUrl } from "@/lib/site";
import { SITEMAP_PAGE_SIZE, sitemapPageCount } from "@/lib/sitemap";

// Sitemap paginado. Um portal de notícias cresce sem teto, e um arquivo único
// esbarraria no limite do Google (50 mil URLs / 50 MB) — as matérias novas
// simplesmente parariam de ser indexadas, em silêncio.
//
// A página 0 leva as URLs fixas (home, institucionais, editorias, autores) e as
// matérias mais recentes; as demais seguem em ordem decrescente de publicação.
// O índice que aponta para todas fica em /sitemap-index.xml.

export const revalidate = 3600;

export async function generateSitemaps() {
  const total = await countPublishedArticles();
  return Array.from({ length: sitemapPageCount(total) }, (_, id) => ({ id }));
}

export default async function sitemap({
  id,
}: {
  id: Promise<string>;
}): Promise<MetadataRoute.Sitemap> {
  const page = Number(await id) || 0;

  const articles = await getArticleSitemapPage(page + 1, SITEMAP_PAGE_SIZE);
  const newest = articles[0]?.publishedAt;

  const articleEntries = articles.map((article) => ({
    url: absoluteUrl(`/noticia/${article.slug}`),
    lastModified: new Date(article.updatedAt),
    changeFrequency: "weekly" as const,
    priority: 0.7,
  }));

  // URLs fixas só na primeira página, para não duplicá-las em cada arquivo.
  if (page > 0) return articleEntries;

  const [categories, authors, tags, archiveMonths] = await Promise.all([
    getCategories(),
    getAuthors(),
    getTags(),
    getArchiveMonths(),
  ]);

  const staticPaths = [
    "/sobre",
    "/politica-editorial",
    "/privacidade",
    "/anuncie",
    "/ultimas",
    "/arquivo",
  ];

  return [
    {
      url: absoluteUrl("/"),
      lastModified: newest ? new Date(newest) : new Date(),
      changeFrequency: "hourly",
      priority: 1,
    },
    ...staticPaths.map((path) => ({
      url: absoluteUrl(path),
      lastModified: new Date(),
      changeFrequency: "monthly" as const,
      priority: 0.4,
    })),
    ...categories.map((category) => ({
      url: absoluteUrl(`/editoria/${category.slug}`),
      lastModified: newest ? new Date(newest) : new Date(),
      changeFrequency: "daily" as const,
      priority: 0.8,
    })),
    ...tags.map((tag) => ({
      url: absoluteUrl(`/tag/${slugify(tag)}`),
      lastModified: newest ? new Date(newest) : new Date(),
      changeFrequency: "weekly" as const,
      priority: 0.5,
    })),
    ...[...new Set(archiveMonths.map((month) => month.year))].map((year) => ({
      url: absoluteUrl(`/arquivo/${year}`),
      lastModified: newest ? new Date(newest) : new Date(),
      changeFrequency: "monthly" as const,
      priority: 0.4,
    })),
    ...archiveMonths.map((month) => ({
      url: absoluteUrl(`/arquivo/${month.year}/${month.month}`),
      lastModified: new Date(`${month.year}-${month.month}-01T12:00:00-03:00`),
      changeFrequency: "monthly" as const,
      priority: 0.4,
    })),
    ...authors.flatMap((author) => {
      const paths = [`/autor/${author.slug}`];
      if (author.isColumnist) paths.push(`/colunista/${author.slug}`);
      return paths.map((path) => ({
        url: absoluteUrl(path),
        lastModified: newest ? new Date(newest) : new Date(),
        changeFrequency: "weekly" as const,
        priority: 0.5,
      }));
    }),
    ...articleEntries,
  ];
}
