import type { MetadataRoute } from "next";
import { getAllArticles, getCategories } from "@/lib/content";
import { absoluteUrl } from "@/lib/site";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [articles, categories] = await Promise.all([
    getAllArticles(1000),
    getCategories(),
  ]);

  const newest = articles[0]?.publishedAt;

  return [
    {
      url: absoluteUrl("/"),
      lastModified: newest ? new Date(newest) : new Date(),
      changeFrequency: "hourly",
      priority: 1,
    },
    ...categories.map((category) => ({
      url: absoluteUrl(`/editoria/${category.slug}`),
      lastModified: newest ? new Date(newest) : new Date(),
      changeFrequency: "daily" as const,
      priority: 0.8,
    })),
    ...articles.map((article) => ({
      url: absoluteUrl(`/noticia/${article.slug}`),
      lastModified: new Date(article.publishedAt),
      changeFrequency: "weekly" as const,
      priority: 0.7,
    })),
  ];
}
