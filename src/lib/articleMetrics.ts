import type { Payload, Where } from "payload";
import type { Article as PayloadArticle } from "@/payload-types";
import { publishedWhere } from "@/lib/publishing";
import { SITE_URL } from "@/lib/site";

export const ARTICLE_METRIC_SOURCE_OPTIONS = [
  { label: "Google", value: "google" },
  { label: "Redes sociais", value: "social" },
  { label: "WhatsApp", value: "whatsapp" },
  { label: "Newsletter", value: "newsletter" },
  { label: "Direto", value: "direct" },
  { label: "Interno", value: "internal" },
  { label: "Outros", value: "other" },
] as const;

export type ArticleMetricSource =
  (typeof ARTICLE_METRIC_SOURCE_OPTIONS)[number]["value"];

export type ScrollDepth = 25 | 50 | 75 | 100;

export interface ArticleMetricInput {
  slug: string;
  url?: string;
  referrer?: string;
  depth?: number;
  now?: Date;
}

export interface ArticleMetricDailyLike {
  date: string;
  slug: string;
  title?: string | null;
  author?: number | string | { id?: number | string } | null;
  authorName?: string | null;
  category?: number | string | { id?: number | string } | null;
  categoryName?: string | null;
  source: ArticleMetricSource | string;
  views?: number | null;
  scroll25?: number | null;
  scroll50?: number | null;
  scroll75?: number | null;
  scroll100?: number | null;
}

export interface MetricRankingItem {
  key: string;
  label: string;
  views: number;
}

export interface MetricWindowSummary {
  views7: number;
  previousViews7: number;
  trend7: number;
  views30: number;
  previousViews30: number;
  trend30: number;
  topSource: ArticleMetricSource | "none";
  averageReadDepth: number;
}

export interface EditorialMetricsSummary extends MetricWindowSummary {
  topAuthors: MetricRankingItem[];
  topCategories: MetricRankingItem[];
  topSources: MetricRankingItem[];
}

const DAY_MS = 24 * 60 * 60 * 1000;
const sourceValues = new Set<string>(
  ARTICLE_METRIC_SOURCE_OPTIONS.map((option) => option.value)
);

export function localDateKey(
  value: Date = new Date(),
  timeZone = "America/Sao_Paulo"
): string {
  const parts = new Intl.DateTimeFormat("en-CA", {
    day: "2-digit",
    month: "2-digit",
    timeZone,
    year: "numeric",
  }).formatToParts(value);
  const byType = Object.fromEntries(parts.map((part) => [part.type, part.value]));
  return `${byType.year}-${byType.month}-${byType.day}`;
}

export function metricDateDaysAgo(days: number, now: Date = new Date()): string {
  return localDateKey(new Date(now.getTime() - days * DAY_MS));
}

export function classifyArticleSource({
  referrer,
  siteUrl = SITE_URL,
  url,
}: {
  referrer?: string;
  siteUrl?: string;
  url?: string;
}): ArticleMetricSource {
  const utmSource = readUTMSource(url);
  if (utmSource) return normalizeSource(utmSource);

  const ref = parseURL(referrer);
  if (!ref) return "direct";

  const site = parseURL(siteUrl);
  if (site && ref.hostname === site.hostname) return "internal";

  return sourceFromHost(ref.hostname);
}

export function normalizeScrollDepth(value: unknown): ScrollDepth | undefined {
  const n = typeof value === "number" ? value : Number(value);
  if (!Number.isFinite(n) || n < 25) return undefined;
  if (n >= 100) return 100;
  if (n >= 75) return 75;
  if (n >= 50) return 50;
  return 25;
}

export function summarizeMetricWindow(
  metrics: ArticleMetricDailyLike[],
  now: Date = new Date()
): MetricWindowSummary {
  const start7 = metricDateDaysAgo(6, now);
  const previousStart7 = metricDateDaysAgo(13, now);
  const start30 = metricDateDaysAgo(29, now);
  const previousStart30 = metricDateDaysAgo(59, now);

  const views7 = sumViewsBetween(metrics, start7);
  const previousViews7 = sumViewsBetween(metrics, previousStart7, start7);
  const views30 = sumViewsBetween(metrics, start30);
  const previousViews30 = sumViewsBetween(metrics, previousStart30, start30);

  return {
    views7,
    previousViews7,
    trend7: trendPercent(views7, previousViews7),
    views30,
    previousViews30,
    trend30: trendPercent(views30, previousViews30),
    topSource: topSource(metrics, start30),
    averageReadDepth: averageReadDepth(metrics, start30),
  };
}

export function rankMetrics(
  metrics: ArticleMetricDailyLike[],
  group: "author" | "category" | "source",
  startDate: string,
  limit = 5
): MetricRankingItem[] {
  const totals = new Map<string, MetricRankingItem>();

  for (const metric of metrics) {
    if (metric.date < startDate) continue;
    const views = metric.views ?? 0;
    if (views <= 0) continue;

    const key =
      group === "author"
        ? relationKey(metric.author, metric.authorName)
        : group === "category"
          ? relationKey(metric.category, metric.categoryName)
          : String(metric.source || "other");
    const label =
      group === "author"
        ? metric.authorName || "Autor sem nome"
        : group === "category"
          ? metric.categoryName || "Editoria sem nome"
          : sourceLabel(metric.source);

    const current = totals.get(key) ?? { key, label, views: 0 };
    current.views += views;
    totals.set(key, current);
  }

  return [...totals.values()]
    .sort((a, b) => b.views - a.views)
    .slice(0, limit);
}

export async function recordArticleMetric(
  payload: Payload,
  input: ArticleMetricInput
): Promise<void> {
  const slug = String(input.slug ?? "").trim();
  if (!slug) return;

  const now = input.now ?? new Date();
  const date = localDateKey(now);
  const source = classifyArticleSource({
    url: input.url,
    referrer: input.referrer,
  });
  const depth = normalizeScrollDepth(input.depth);
  const field = depth ? (`scroll${depth}` as const) : "views";

  const article = await findPublishedMetricArticle(payload, slug);
  if (!article) return;

  const authorID = numericRelationID(article.author);
  const categoryID = numericRelationID(article.category);
  if (!authorID || !categoryID) return;

  const authorName =
    typeof article.author === "object" && article.author ? article.author.name : "";
  const categoryName =
    typeof article.category === "object" && article.category
      ? article.category.name
      : "";
  const key = `${date}:${slug}:${source}`;

  const existing = await payload.find({
    collection: "article-metrics-daily",
    depth: 0,
    limit: 1,
    overrideAccess: true,
    where: { key: { equals: key } },
  });
  const doc = existing.docs[0] as ArticleMetricDailyLike & { id: number | string };

  if (doc) {
    await payload.update({
      collection: "article-metrics-daily",
      id: doc.id,
      overrideAccess: true,
      data: { [field]: (doc[field] ?? 0) + 1 },
    });
    return;
  }

  await payload.create({
    collection: "article-metrics-daily",
    overrideAccess: true,
    data: {
      key,
      date,
      article: article.id,
      slug,
      title: article.title,
      author: authorID,
      authorName,
      category: categoryID,
      categoryName,
      source,
      views: field === "views" ? 1 : 0,
      scroll25: field === "scroll25" ? 1 : 0,
      scroll50: field === "scroll50" ? 1 : 0,
      scroll75: field === "scroll75" ? 1 : 0,
      scroll100: field === "scroll100" ? 1 : 0,
    },
  });
}

export async function getEditorialMetricsSummary(
  payload: Payload,
  now: Date = new Date()
): Promise<EditorialMetricsSummary> {
  const start60 = metricDateDaysAgo(59, now);
  let metrics: ArticleMetricDailyLike[] = [];

  try {
    const result = await payload.find({
      collection: "article-metrics-daily",
      depth: 0,
      limit: 5000,
      overrideAccess: true,
      where: { date: { greater_than_equal: start60 } },
    });
    metrics = result.docs as ArticleMetricDailyLike[];
  } catch {
    metrics = [];
  }

  const window = summarizeMetricWindow(metrics, now);
  const start30 = metricDateDaysAgo(29, now);

  return {
    ...window,
    topAuthors: rankMetrics(metrics, "author", start30, 5),
    topCategories: rankMetrics(metrics, "category", start30, 5),
    topSources: rankMetrics(metrics, "source", start30, 5),
  };
}

export function sourceLabel(source: string | undefined): string {
  return (
    ARTICLE_METRIC_SOURCE_OPTIONS.find((option) => option.value === source)
      ?.label ?? "Outros"
  );
}

function parseURL(value?: string): URL | undefined {
  if (!value) return undefined;
  try {
    return new URL(value);
  } catch {
    return undefined;
  }
}

function readUTMSource(url?: string): string | undefined {
  return parseURL(url)?.searchParams.get("utm_source")?.trim() || undefined;
}

function normalizeSource(value: string): ArticleMetricSource {
  const source = value.trim().toLowerCase();
  if (!source) return "direct";
  if (sourceValues.has(source)) return source as ArticleMetricSource;
  if (source.includes("google")) return "google";
  if (source.includes("whatsapp") || source === "wa") return "whatsapp";
  if (source.includes("newsletter") || source.includes("email")) {
    return "newsletter";
  }
  if (
    [
      "facebook",
      "fb",
      "instagram",
      "threads",
      "twitter",
      "x",
      "t.co",
      "linkedin",
      "telegram",
      "bluesky",
      "bsky",
      "social",
    ].some((item) => source.includes(item))
  ) {
    return "social";
  }
  return "other";
}

function sourceFromHost(hostname: string): ArticleMetricSource {
  const host = hostname.toLowerCase().replace(/^www\./, "");
  if (host.includes("google.")) return "google";
  if (host.includes("whatsapp.") || host === "wa.me") return "whatsapp";
  if (
    [
      "facebook.com",
      "m.facebook.com",
      "instagram.com",
      "threads.net",
      "twitter.com",
      "x.com",
      "t.co",
      "linkedin.com",
      "telegram.org",
      "t.me",
      "bsky.app",
    ].some((domain) => host === domain || host.endsWith(`.${domain}`))
  ) {
    return "social";
  }
  return "other";
}

function relationID(
  value: number | string | { id?: number | string } | null | undefined
) {
  if (!value) return undefined;
  return typeof value === "object" ? value.id : value;
}

function numericRelationID(
  value: number | string | { id?: number | string } | null | undefined
): number | undefined {
  const id = relationID(value);
  if (typeof id === "number") return id;
  const numeric = Number(id);
  return Number.isFinite(numeric) ? numeric : undefined;
}

function relationKey(
  value: number | string | { id?: number | string } | null | undefined,
  fallback?: string | null
): string {
  const id = relationID(value);
  return id ? String(id) : fallback || "unknown";
}

function trendPercent(current: number, previous: number): number {
  if (previous <= 0) return current > 0 ? 100 : 0;
  return Math.round(((current - previous) / previous) * 100);
}

function metricViews(metric: ArticleMetricDailyLike): number {
  return metric.views ?? 0;
}

function sumViewsBetween(
  metrics: ArticleMetricDailyLike[],
  startDate: string,
  endDate?: string
): number {
  return metrics.reduce((total, metric) => {
    if (metric.date < startDate) return total;
    if (endDate && metric.date >= endDate) return total;
    return total + metricViews(metric);
  }, 0);
}

function topSource(
  metrics: ArticleMetricDailyLike[],
  startDate: string
): ArticleMetricSource | "none" {
  const top = rankMetrics(metrics, "source", startDate, 1)[0];
  return top ? (top.key as ArticleMetricSource) : "none";
}

function averageReadDepth(
  metrics: ArticleMetricDailyLike[],
  startDate: string
): number {
  let views = 0;
  let depthPoints = 0;

  for (const metric of metrics) {
    if (metric.date < startDate) continue;
    views += metric.views ?? 0;
    depthPoints +=
      (metric.scroll25 ?? 0) * 25 +
      (metric.scroll50 ?? 0) * 25 +
      (metric.scroll75 ?? 0) * 25 +
      (metric.scroll100 ?? 0) * 25;
  }

  if (views <= 0) return 0;
  return Math.min(100, Math.round(depthPoints / views));
}

async function findPublishedMetricArticle(
  payload: Payload,
  slug: string
): Promise<PayloadArticle | undefined> {
  const where: Where = publishedWhere({ slug: { equals: slug } });
  const result = await payload.find({
    collection: "articles",
    depth: 1,
    limit: 1,
    overrideAccess: true,
    where,
  });
  return result.docs[0] as PayloadArticle | undefined;
}
