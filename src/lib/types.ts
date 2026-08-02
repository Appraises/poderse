import type { Article as PayloadArticle } from "@/payload-types";

export interface Category {
  slug: string;
  name: string;
  description?: string;
  seoTitle?: string;
  seoDescription?: string;
  socialImage?: { src: string; alt: string };
}

export interface Tag {
  slug: string;
  name: string;
  description?: string;
  seoTitle?: string;
  seoDescription?: string;
  socialImage?: { src: string; alt: string };
}

export interface Author {
  slug: string;
  name: string;
  role: string;
  bio?: string;
  initials: string;
  avatarClass: string;
  isColumnist: boolean;
  email?: string;
  photo?: { src: string; alt: string };
  seoTitle?: string;
  seoDescription?: string;
  socialImage?: { src: string; alt: string };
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

export interface TickerItem {
  title: string;
  href: string;
}

export interface ArticleImage {
  src: string;
  alt: string;
  caption: string;
  credit: string;
}

export type ArticleBody = NonNullable<PayloadArticle["body"]>;

export interface Article {
  slug: string;
  title: string;
  subtitle: string;
  categorySlug: string;
  categoryName: string;
  author: string;
  authorSlug?: string;
  authorRole?: string;
  publishedAt: string;
  updatedAt: string;
  readingTimeMinutes: number;
  image: ArticleImage;
  body: ArticleBody;
  tags: string[];
  tagSlugs: string[];
  metaTitle?: string;
  metaDescription?: string;
  ogImage?: string;
}

export interface SiteSettings {
  tagline: string;
  footerDescription: string;
  social: {
    whatsapp?: string;
    instagram?: string;
    x?: string;
    youtube?: string;
  };
  contact: {
    redacaoEmail?: string;
    comercialEmail?: string;
    address?: string;
  };
}

export interface PaginatedArticles {
  articles: Article[];
  page: number;
  totalPages: number;
  totalDocs: number;
}

export interface ActiveAd {
  id: number | string;
  title: string;
  advertiser: string;
  provider: "internal" | "google";
  googleAdUnit?: string;
  targetUrl?: string;
  image?: { src: string; alt: string };
  mobileImage?: { src: string; alt: string };
}

export interface ArchiveMonth {
  year: string;
  month: string;
  label: string;
  count: number;
}

export interface ArchiveYear {
  year: string;
  count: number;
  months: ArchiveMonth[];
}
