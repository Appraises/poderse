import type { MetadataRoute } from "next";
import { getAllArticles, getAuthors, getCategories } from "@/lib/content";
import { absoluteUrl } from "@/lib/site";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [articles, categories, authors] = await Promise.all([
    getAllArticles(1000),
    getCategories(),
    getAuthors(),
  ]);

  const newest = articles[0]?.publishedAt;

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
    ...articles.map((article) => ({
      url: absoluteUrl(`/noticia/${article.slug}`),
      lastModified: new Date(article.publishedAt),
      changeFrequency: "weekly" as const,
      priority: 0.7,
    })),
  ];
}
