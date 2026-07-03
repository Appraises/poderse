import type { Article as PayloadArticle } from "@/payload-types";

export interface Category {
  slug: string;
  name: string;
  description?: string;
}

export interface Columnist {
  slug: string;
  name: string;
  role: string;
  initials: string;
  avatarClass: string;
  latestTitle: string;
  latestSlug?: string;
}

export interface ArticleImage {
  src: string;
  alt: string;
  caption: string;
  credit: string;
}

export type ArticleBody = PayloadArticle["body"];

export interface Article {
  slug: string;
  title: string;
  subtitle: string;
  categorySlug: string;
  categoryName: string;
  author: string;
  publishedAt: string;
  image: ArticleImage;
  body: ArticleBody;
  tags: string[];
}

export interface PaginatedArticles {
  articles: Article[];
  page: number;
  totalPages: number;
  totalDocs: number;
}
