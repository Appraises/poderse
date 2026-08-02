import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { absoluteUrl, SITE_URL } from "../src/lib/site";
import { SITEMAP_PAGE_SIZE } from "../src/lib/sitemap";

type Check = {
  name: string;
  pass: boolean;
  detail?: string;
};

const root = process.cwd();

function source(path: string) {
  return readFileSync(resolve(root, path), "utf8");
}

function isAbsoluteHTTP(value: string) {
  try {
    const url = new URL(value);
    return url.protocol === "http:" || url.protocol === "https:";
  } catch {
    return false;
  }
}

function check(name: string, pass: boolean, detail?: string): Check {
  return { name, pass, detail };
}

const sitemap = source("src/app/sitemap.ts");
const sitemapIndex = source("src/app/sitemap-index.xml/route.ts");
const newsSitemap = source("src/app/news-sitemap.xml/route.ts");
const seo = source("src/lib/seo.ts");
const articlePage = source("src/app/(site)/noticia/[slug]/page.tsx");

const checks: Check[] = [
  check("SITE_URL absoluto", isAbsoluteHTTP(SITE_URL), SITE_URL),
  check("canonical absoluto", isAbsoluteHTTP(absoluteUrl("/ultimas"))),
  check("sitemap pagina artigos", SITEMAP_PAGE_SIZE > 0 && SITEMAP_PAGE_SIZE <= 50000),
  check("sitemap usa URLs absolutas", sitemap.includes("absoluteUrl(`/noticia/${article.slug}`)")),
  check("sitemap inclui tags", sitemap.includes("/tag/")),
  check("sitemap inclui arquivo mensal", sitemap.includes("/arquivo/${month.year}/${month.month}")),
  check("sitemap index inclui News sitemap", sitemapIndex.includes('absoluteUrl("/news-sitemap.xml")')),
  check("News sitemap usa janela de 48h", newsSitemap.includes("48 * 60 * 60 * 1000")),
  check("News sitemap limita 1.000 noticias", newsSitemap.includes("NEWS_SITEMAP_LIMIT = 1000")),
  check("News sitemap escapa XML", newsSitemap.includes("escapeXml(article.title)")),
  check("canonical de pagina 1 fica limpo", seo.includes('page > 1 ? `${basePath}?page=${page}` : basePath')),
  check("NewsArticle tem dateModified", articlePage.includes("dateModified: article.updatedAt")),
  check("NewsArticle tem author.url", articlePage.includes("url: absoluteUrl(`/autor/${article.authorSlug}`)")),
  check("NewsArticle tem publisher.logo", articlePage.includes("/brand/poderse-selo-512.png")),
];

const failed = checks.filter((item) => !item.pass);

for (const item of checks) {
  const prefix = item.pass ? "ok" : "fail";
  console.log(`${prefix} - ${item.name}${item.detail ? ` (${item.detail})` : ""}`);
}

if (failed.length > 0) {
  console.error(`\nSEO check falhou em ${failed.length} item(ns).`);
  process.exit(1);
}
