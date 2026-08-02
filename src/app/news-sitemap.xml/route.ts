import { getAllArticles } from "@/lib/content";
import { absoluteUrl, SITE_NAME } from "@/lib/site";

// Sitemap específico do Google News: apenas matérias das últimas 48h.
export const revalidate = 300;

const TWO_DAYS_MS = 48 * 60 * 60 * 1000;
export const NEWS_SITEMAP_LIMIT = 1000;

function escapeXml(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&apos;");
}

export async function GET() {
  const articles = await getAllArticles(NEWS_SITEMAP_LIMIT);
  const cutoff = Date.now() - TWO_DAYS_MS;
  const recent = articles.filter(
    (a) => new Date(a.publishedAt).getTime() >= cutoff
  );

  const urls = recent
    .map((article) => {
      const url = absoluteUrl(`/noticia/${article.slug}`);
      return `  <url>
    <loc>${url}</loc>
    <news:news>
      <news:publication>
        <news:name>${escapeXml(SITE_NAME)}</news:name>
        <news:language>pt</news:language>
      </news:publication>
      <news:publication_date>${new Date(
        article.publishedAt
      ).toISOString()}</news:publication_date>
      <news:title>${escapeXml(article.title)}</news:title>
    </news:news>
  </url>`;
    })
    .join("\n");

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"
        xmlns:news="http://www.google.com/schemas/sitemap-news/0.9">
${urls}
</urlset>`;

  return new Response(xml, {
    headers: { "Content-Type": "application/xml; charset=utf-8" },
  });
}
