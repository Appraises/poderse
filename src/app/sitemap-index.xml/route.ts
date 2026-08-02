import { countPublishedArticles } from "@/lib/content";
import { absoluteUrl } from "@/lib/site";
import { sitemapPageCount } from "@/lib/sitemap";

// Índice que aponta para os sitemaps paginados gerados por generateSitemaps
// (/sitemap/0.xml, /sitemap/1.xml, ...) e para o sitemap de notícias.
// É este endereço que o robots.txt divulga aos buscadores.

export const revalidate = 3600;

export async function GET() {
  const total = await countPublishedArticles();
  const pages = sitemapPageCount(total);

  const entries = [
    ...Array.from({ length: pages }, (_, i) =>
      absoluteUrl(`/sitemap/${i}.xml`)
    ),
    absoluteUrl("/news-sitemap.xml"),
  ];

  const lastmod = new Date().toISOString();
  const body = entries
    .map(
      (loc) => `  <sitemap>
    <loc>${loc}</loc>
    <lastmod>${lastmod}</lastmod>
  </sitemap>`
    )
    .join("\n");

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${body}
</sitemapindex>`;

  return new Response(xml, {
    headers: { "Content-Type": "application/xml; charset=utf-8" },
  });
}
