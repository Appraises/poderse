import type { Article } from "./types";
import { lexicalToPlainText } from "./lexical";
import { slugify } from "./slug";

export type SearchSort = "relevance" | "newest" | "oldest" | "most-read";

export interface SearchPagination<T> {
  items: T[];
  page: number;
  totalDocs: number;
  totalPages: number;
}

function normalize(value: unknown): string {
  return String(value ?? "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();
}

function tokens(term: string): string[] {
  return normalize(term)
    .split(/\s+/)
    .map((token) => token.trim())
    .filter(Boolean);
}

function includesToken(value: unknown, token: string): boolean {
  return normalize(value).includes(token);
}

export function articleMatchesTag(article: Article, tagSlug: string): boolean {
  const wanted = slugify(tagSlug);
  return article.tagSlugs.includes(wanted) || article.tags.some((tag) => slugify(tag) === wanted);
}

export function scoreArticleForSearch(article: Article, term: string): number {
  const termTokens = tokens(term);
  if (termTokens.length === 0) return 1;

  let score = 0;
  const body = lexicalToPlainText(article.body);
  for (const token of termTokens) {
    if (includesToken(article.title, token)) score += 12;
    if (includesToken(article.subtitle, token)) score += 7;
    if (article.tags.some((tag) => includesToken(tag, token))) score += 7;
    if (includesToken(article.categoryName, token)) score += 5;
    if (includesToken(article.author, token)) score += 5;
    if (includesToken(body, token)) score += 2;
  }

  return score;
}

export function sortArticlesForSearch(
  articles: Article[],
  sort: SearchSort,
  viewsBySlug: Map<string, number>,
  term = ""
): Article[] {
  const scored = articles.map((article) => ({
    article,
    score: scoreArticleForSearch(article, term),
    views: viewsBySlug.get(article.slug) ?? 0,
  }));

  if (term.trim()) {
    scored.sort((a, b) => {
      if (sort === "relevance" && b.score !== a.score) return b.score - a.score;
      if (sort === "most-read" && b.views !== a.views) return b.views - a.views;
      return new Date(b.article.publishedAt).getTime() - new Date(a.article.publishedAt).getTime();
    });
    return scored.filter((item) => item.score > 0).map((item) => item.article);
  }

  scored.sort((a, b) => {
    if (sort === "oldest") {
      return new Date(a.article.publishedAt).getTime() - new Date(b.article.publishedAt).getTime();
    }
    if (sort === "most-read" && b.views !== a.views) return b.views - a.views;
    return new Date(b.article.publishedAt).getTime() - new Date(a.article.publishedAt).getTime();
  });
  return scored.map((item) => item.article);
}

export function paginateSearchResults<T>(
  items: T[],
  page = 1,
  limit = 10
): SearchPagination<T> {
  const safeLimit = Math.max(1, limit);
  const safePage = Math.max(1, page);
  const totalDocs = items.length;
  const totalPages = Math.max(1, Math.ceil(totalDocs / safeLimit));
  const start = (safePage - 1) * safeLimit;
  return {
    items: items.slice(start, start + safeLimit),
    page: safePage,
    totalDocs,
    totalPages,
  };
}
