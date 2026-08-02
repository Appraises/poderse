import type { Payload, Where } from "payload";
import type { Article, ArticleView, User } from "@/payload-types";
import {
  metricDateDaysAgo,
  sourceLabel,
  summarizeMetricWindow,
  type ArticleMetricDailyLike,
  type ArticleMetricSource,
} from "@/lib/articleMetrics";
import { linkedAuthorID, roleOf } from "@/lib/access";
import {
  editorialStatusLabel,
  isProductionEditorialStatus,
  isReviewEditorialStatus,
  normalizeEditorialStatus,
} from "@/lib/editorialWorkflow";

const admin = "/admin";
const publicArticleBase = "/noticia";
const writerArticleLimit = 1000;

type AuthorID = number | string;

export type WriterDashboardSourceArticle = Pick<
  Article,
  | "id"
  | "title"
  | "slug"
  | "editorialStatus"
  | "publishedAt"
  | "updatedAt"
  | "_status"
>;

export type WriterDashboardSourceView = Pick<ArticleView, "slug" | "count">;

export type WriterDashboardArticle = WriterDashboardSourceArticle & {
  editHref: string;
  publicHref?: string;
  recentViews: number;
  statusLabel: string;
  views: number;
};

export type WriterDashboardData = {
  authorID?: AuthorID;
  hasAuthor: boolean;
  counts: {
    drafts: number;
    review: number;
    published: number;
    totalViews: number;
    views7: number;
    views30: number;
    trend7: number;
    trend30: number;
    averageReadDepth: number;
  };
  topSource: ArticleMetricSource | "none";
  topSourceLabel: string;
  continueItems: WriterDashboardArticle[];
  recentPublished: WriterDashboardArticle[];
  mostViewed: WriterDashboardArticle[];
  mostViewedRecent: WriterDashboardArticle[];
};

type DashboardUser = User | null | undefined;

export function isProducerRole(role: User["role"] | undefined): boolean {
  return role === "reporter" || role === "colunista";
}

export function shouldUsePersonalWriterHome(user: DashboardUser): boolean {
  return isProducerRole(roleOf(user));
}

export function shouldShowCompactWriterBlock(user: DashboardUser): boolean {
  const role = roleOf(user);
  if (!role || isProducerRole(role) || role === "comercial") return false;
  return Boolean(linkedAuthorID(user));
}

export function emptyWriterDashboard(authorID?: AuthorID): WriterDashboardData {
  return {
    authorID,
    hasAuthor: Boolean(authorID),
    counts: {
      drafts: 0,
      review: 0,
      published: 0,
      totalViews: 0,
      views7: 0,
      views30: 0,
      trend7: 0,
      trend30: 0,
      averageReadDepth: 0,
    },
    topSource: "none",
    topSourceLabel: "Sem dados",
    continueItems: [],
    recentPublished: [],
    mostViewed: [],
    mostViewedRecent: [],
  };
}

function time(value?: string | null): number {
  if (!value) return 0;
  const parsed = new Date(value).getTime();
  return Number.isNaN(parsed) ? 0 : parsed;
}

function statusLabel(article: WriterDashboardSourceArticle, now: number): string {
  const status = normalizeEditorialStatus(article.editorialStatus);
  if (status === "review") return "Em revisão";
  if (status === "approved") return "Aprovada";
  if (article._status === "published") {
    return time(article.publishedAt) > now ? "Agendada" : "Publicada";
  }
  return editorialStatusLabel(status);
}

function isDraft(article: WriterDashboardSourceArticle): boolean {
  return isProductionEditorialStatus(article.editorialStatus);
}

function isReview(article: WriterDashboardSourceArticle): boolean {
  return isReviewEditorialStatus(article.editorialStatus);
}

function isPublished(article: WriterDashboardSourceArticle): boolean {
  return article._status === "published";
}

function sortByUpdatedAtDesc(
  a: WriterDashboardSourceArticle,
  b: WriterDashboardSourceArticle
): number {
  return time(b.updatedAt) - time(a.updatedAt);
}

function sortByPublishedAtDesc(
  a: WriterDashboardSourceArticle,
  b: WriterDashboardSourceArticle
): number {
  return time(b.publishedAt) - time(a.publishedAt);
}

function toArticleItem(
  article: WriterDashboardSourceArticle,
  views: number,
  recentViews: number,
  now: number
): WriterDashboardArticle {
  const publicHref =
    article._status === "published" && time(article.publishedAt) <= now && article.slug
      ? `${publicArticleBase}/${encodeURIComponent(article.slug)}`
      : undefined;

  return {
    ...article,
    editHref: `${admin}/collections/articles/${article.id}`,
    publicHref,
    recentViews,
    statusLabel: statusLabel(article, now),
    views,
  };
}

export function summarizeWriterDashboard(
  authorID: AuthorID,
  articles: WriterDashboardSourceArticle[],
  views: WriterDashboardSourceView[],
  dailyMetrics: ArticleMetricDailyLike[] = [],
  now: number = Date.now()
): WriterDashboardData {
  const articleSlugs = new Set(
    articles.map((article) => article.slug).filter(Boolean)
  );

  const viewsBySlug = new Map<string, number>();
  for (const view of views) {
    if (!articleSlugs.has(view.slug)) continue;
    viewsBySlug.set(view.slug, (viewsBySlug.get(view.slug) ?? 0) + view.count);
  }

  const currentDate = new Date(now);
  const start30 = metricDateDaysAgo(29, currentDate);
  const ownMetrics = dailyMetrics.filter((metric) => articleSlugs.has(metric.slug));
  const performance = summarizeMetricWindow(ownMetrics, currentDate);
  const recentViewsBySlug = new Map<string, number>();
  for (const metric of ownMetrics) {
    if (metric.date < start30) continue;
    recentViewsBySlug.set(
      metric.slug,
      (recentViewsBySlug.get(metric.slug) ?? 0) + (metric.views ?? 0)
    );
  }

  const withViews = articles.map((article) =>
    toArticleItem(
      article,
      viewsBySlug.get(article.slug) ?? 0,
      recentViewsBySlug.get(article.slug) ?? 0,
      now
    )
  );

  return {
    authorID,
    hasAuthor: true,
    counts: {
      drafts: articles.filter(isDraft).length,
      review: articles.filter(isReview).length,
      published: articles.filter(isPublished).length,
      totalViews: [...viewsBySlug.values()].reduce((total, count) => total + count, 0),
      views7: performance.views7,
      views30: performance.views30,
      trend7: performance.trend7,
      trend30: performance.trend30,
      averageReadDepth: performance.averageReadDepth,
    },
    topSource: performance.topSource,
    topSourceLabel:
      performance.topSource === "none" ? "Sem dados" : sourceLabel(performance.topSource),
    continueItems: withViews
      .filter((article) => isDraft(article) || isReview(article))
      .sort(sortByUpdatedAtDesc)
      .slice(0, 5),
    recentPublished: withViews.filter(isPublished).sort(sortByPublishedAtDesc).slice(0, 5),
    mostViewed: withViews
      .filter((article) => article.views > 0)
      .sort((a, b) => b.views - a.views)
      .slice(0, 5),
    mostViewedRecent: withViews
      .filter((article) => article.recentViews > 0)
      .sort((a, b) => b.recentViews - a.recentViews)
      .slice(0, 5),
  };
}

function slugsWhere(slugs: string[]): Where | undefined {
  if (slugs.length === 0) return undefined;
  if (slugs.length === 1) return { slug: { equals: slugs[0] } };
  return { or: slugs.map((slug) => ({ slug: { equals: slug } })) };
}

export async function getWriterDashboardData(
  payload: Payload,
  user: DashboardUser,
  now: number = Date.now()
): Promise<WriterDashboardData> {
  const authorID = linkedAuthorID(user);
  if (!authorID) return emptyWriterDashboard();

  let articles: WriterDashboardSourceArticle[] = [];
  try {
    const result = await payload.find({
      collection: "articles",
      depth: 0,
      draft: true,
      limit: writerArticleLimit,
      overrideAccess: true,
      sort: "-updatedAt",
      where: { author: { equals: authorID } },
    });
    articles = result.docs as WriterDashboardSourceArticle[];
  } catch {
    return emptyWriterDashboard(authorID);
  }

  const slugs = [...new Set(articles.map((article) => article.slug).filter(Boolean))];
  const where = slugsWhere(slugs);
  if (!where) return summarizeWriterDashboard(authorID, articles, [], [], now);

  let views: WriterDashboardSourceView[] = [];
  try {
    const result = await payload.find({
      collection: "article-views",
      depth: 0,
      limit: Math.max(slugs.length, 1),
      overrideAccess: true,
      where,
    });
    views = result.docs as WriterDashboardSourceView[];
  } catch {
    views = [];
  }

  let dailyMetrics: ArticleMetricDailyLike[] = [];
  try {
    const result = await payload.find({
      collection: "article-metrics-daily",
      depth: 0,
      limit: 5000,
      overrideAccess: true,
      where: {
        and: [
          where,
          { date: { greater_than_equal: metricDateDaysAgo(59, new Date(now)) } },
        ],
      },
    });
    dailyMetrics = result.docs as ArticleMetricDailyLike[];
  } catch {
    dailyMetrics = [];
  }

  return summarizeWriterDashboard(authorID, articles, views, dailyMetrics, now);
}
