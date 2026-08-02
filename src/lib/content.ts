import config from "@payload-config";
import { getPayload, type Where } from "payload";
import {
  mapAd,
  mapArticle,
  mapAuthor,
  mapCategory,
  mapTag,
} from "./mappers";
import { isPublishedDoc, publishedWhere } from "./publishing";
import {
  articleMatchesTag,
  paginateSearchResults,
  sortArticlesForSearch,
  type SearchSort,
} from "./search";
import { slugify } from "./slug";
import type {
  AdCampaign as PayloadAdCampaign,
  Article as PayloadArticle,
  Category as PayloadCategory,
} from "@/payload-types";
import type {
  ActiveAd,
  ArchiveMonth,
  ArchiveYear,
  Article,
  Author,
  Category,
  Columnist,
  PaginatedArticles,
  SiteSettings,
  Tag,
  TickerItem,
} from "./types";

const db = () => getPayload({ config });
type AdSlotValue = PayloadAdCampaign["slot"];

// Os mapeadores vivem em ./mappers (sem dependência do Payload em runtime)
// para poderem ser testados isoladamente.
export {
  mapAd,
  mapArticle,
  mapAuthor,
  mapCategory,
  mapTag,
  mediaImage,
} from "./mappers";

// O portão de visibilidade pública vive em ./publishing (sem dependência do
// Payload) para poder ser testado isoladamente. Reexportado por conveniência
// de quem já consome esta camada.
export { isPublishedDoc, publishedWhere } from "./publishing";

async function findArticles(options: {
  where?: Where;
  limit?: number;
  page?: number;
  sort?: string;
}): Promise<{ articles: Article[]; totalPages: number; totalDocs: number }> {
  const payload = await db();
  const result = await payload.find({
    collection: "articles",
    where: publishedWhere(options.where),
    limit: options.limit ?? 20,
    page: options.page,
    sort: options.sort ?? "-publishedAt",
    depth: 1,
  });
  return {
    articles: result.docs.map(mapArticle),
    totalPages: result.totalPages,
    totalDocs: result.totalDocs,
  };
}

export async function getAllArticles(limit = 100): Promise<Article[]> {
  return (await findArticles({ limit })).articles;
}

/** Quantas matérias estão publicamente visíveis. Usado para paginar o sitemap. */
export async function countPublishedArticles(): Promise<number> {
  const payload = await db();
  const result = await payload.count({
    collection: "articles",
    where: publishedWhere(),
  });
  return result.totalDocs;
}

export interface SitemapEntry {
  slug: string;
  publishedAt: string;
  updatedAt: string;
}

/**
 * Página de matérias para o sitemap. Evita `depth` e o mapeamento completo:
 * só precisamos de slug e data, e o volume aqui cresce sem teto.
 */
export async function getArticleSitemapPage(
  page: number,
  limit: number
): Promise<SitemapEntry[]> {
  const payload = await db();
  const result = await payload.find({
    collection: "articles",
    where: publishedWhere(),
    limit,
    page,
    sort: "-publishedAt",
    depth: 0,
    select: { slug: true, publishedAt: true, updatedAt: true },
  });
  return result.docs.map((doc) => ({
    slug: doc.slug,
    publishedAt: doc.publishedAt ?? doc.updatedAt,
    updatedAt: doc.updatedAt,
  }));
}

async function getPublishedArticleFromRelation(
  value: unknown
): Promise<Article | undefined> {
  if (!value) return undefined;
  const payload = await db();
  const findByID = async (id: number | string) => {
    try {
      const doc = await payload.findByID({
        collection: "articles",
        id,
        depth: 1,
      });
      return isPublishedDoc(doc) ? mapArticle(doc) : undefined;
    } catch {
      return undefined;
    }
  };

  if (typeof value === "object") {
    const doc = value as PayloadArticle;
    const needsHydration =
      typeof doc.image !== "object" ||
      typeof doc.category !== "object" ||
      typeof doc.author !== "object";
    if (needsHydration && doc.id) {
      return findByID(doc.id);
    }
    return isPublishedDoc(doc) ? mapArticle(doc) : undefined;
  }
  return findByID(value as number);
}

async function getPublishedArticlesFromRelations(
  values: unknown[] | null | undefined,
  limit: number
): Promise<Article[]> {
  const articles: Article[] = [];
  for (const value of values ?? []) {
    const article = await getPublishedArticleFromRelation(value);
    if (article && !articles.some((a) => a.slug === article.slug)) {
      articles.push(article);
    }
    if (articles.length >= limit) break;
  }
  return articles;
}

export async function getArticleBySlug(
  slug: string,
  options: { draft?: boolean } = {}
): Promise<Article | undefined> {
  if (options.draft) {
    const payload = await db();
    const result = await payload.find({
      collection: "articles",
      where: { slug: { equals: slug } },
      limit: 1,
      depth: 1,
      draft: true,
    });
    return result.docs[0] ? mapArticle(result.docs[0]) : undefined;
  }
  const { articles } = await findArticles({
    where: { slug: { equals: slug } },
    limit: 1,
  });
  return articles[0];
}

export async function getSettings(): Promise<SiteSettings> {
  const payload = await db();
  const s = await payload.findGlobal({ slug: "settings" });
  return {
    tagline: s.tagline ?? "A política de Sergipe, sem rodeios.",
    footerDescription:
      s.footerDescription ??
      "Portal de notícias dedicado à política do estado de Sergipe: governo, Assembleia, prefeituras, eleições e justiça.",
    social: {
      whatsapp: s.whatsapp ?? undefined,
      instagram: s.instagram ?? undefined,
      x: s.x ?? undefined,
      youtube: s.youtube ?? undefined,
    },
    contact: {
      redacaoEmail: s.redacaoEmail ?? undefined,
      comercialEmail: s.comercialEmail ?? undefined,
      address: s.address ?? undefined,
    },
  };
}

export async function getCategories(): Promise<Category[]> {
  const payload = await db();
  const result = await payload.find({
    collection: "categories",
    sort: "order",
    limit: 50,
  });
  return result.docs.map(mapCategory);
}

export async function getCategoryBySlug(
  slug: string
): Promise<Category | undefined> {
  const payload = await db();
  const result = await payload.find({
    collection: "categories",
    where: { slug: { equals: slug } },
    limit: 1,
  });
  return result.docs[0] ? mapCategory(result.docs[0]) : undefined;
}

export async function getAuthorBySlug(
  slug: string
): Promise<Author | undefined> {
  const payload = await db();
  const result = await payload.find({
    collection: "authors",
    where: { slug: { equals: slug } },
    limit: 1,
    depth: 1,
  });
  return result.docs[0] ? mapAuthor(result.docs[0]) : undefined;
}

export async function getAuthors(): Promise<Author[]> {
  const payload = await db();
  const result = await payload.find({
    collection: "authors",
    sort: "name",
    limit: 100,
    depth: 0,
  });
  return result.docs.map(mapAuthor);
}

export async function getArticlesByAuthor(
  slug: string,
  page = 1,
  limit = 10
): Promise<PaginatedArticles> {
  const result = await findArticles({
    where: { "author.slug": { equals: slug } },
    limit,
    page,
  });
  return { ...result, page };
}

export async function getColumnists(): Promise<Columnist[]> {
  const payload = await db();
  const result = await payload.find({
    collection: "authors",
    where: { isColumnist: { equals: true } },
    sort: "name",
    limit: 20,
    depth: 0,
  });

  return Promise.all(
    result.docs.map(async (doc) => {
      const { articles } = await findArticles({
        where: { "author.slug": { equals: doc.slug } },
        limit: 1,
      });
      const latest = articles[0];
      return {
        slug: doc.slug,
        name: doc.name,
        role: doc.role,
        initials: doc.initials,
        avatarClass: doc.avatarClass ?? "bg-brand",
        latestTitle: latest?.title ?? doc.latestTitle ?? "",
        latestSlug: latest?.slug,
      };
    })
  );
}

export async function getRelatedArticles(
  article: Article,
  limit = 3
): Promise<Article[]> {
  const candidates = (await getAllArticles(100)).filter(
    (candidate) => candidate.slug !== article.slug
  );
  const tags = new Set(article.tags.map((tag) => slugify(tag)));

  return candidates
    .map((candidate) => {
      const tagMatches = candidate.tags.filter((tag) =>
        tags.has(slugify(tag))
      ).length;
      const categoryScore =
        candidate.categorySlug === article.categorySlug ? 10 : 0;
      return {
        article: candidate,
        score: categoryScore + tagMatches * 4,
      };
    })
    .filter((item) => item.score > 0)
    .sort((a, b) => {
      if (b.score !== a.score) return b.score - a.score;
      return (
        new Date(b.article.publishedAt).getTime() -
        new Date(a.article.publishedAt).getTime()
      );
    })
    .map((item) => item.article)
    .concat(candidates)
    .filter((candidate, index, all) => {
      return all.findIndex((item) => item.slug === candidate.slug) === index;
    })
    .slice(0, limit);
}

export async function incrementView(slug: string): Promise<void> {
  const payload = await db();
  const existing = await payload.find({
    collection: "article-views",
    where: { slug: { equals: slug } },
    limit: 1,
  });
  const doc = existing.docs[0];
  if (doc) {
    await payload.update({
      collection: "article-views",
      id: doc.id,
      data: { count: (doc.count ?? 0) + 1 },
    });
  } else {
    await payload.create({
      collection: "article-views",
      data: { slug, count: 1 },
    });
  }
}

export async function getMostRead(limit = 5): Promise<Article[]> {
  const payload = await db();
  const views = await payload.find({
    collection: "article-views",
    sort: "-count",
    limit: limit * 2,
    depth: 0,
  });

  const ordered: Article[] = [];
  for (const v of views.docs) {
    if (!v.count) continue;
    const article = await getArticleBySlug(v.slug);
    if (article) ordered.push(article);
    if (ordered.length >= limit) break;
  }
  if (ordered.length >= limit) return ordered;

  const seen = new Set(ordered.map((a) => a.slug));
  const { articles: flagged } = await findArticles({
    where: { maisLida: { equals: true } },
    limit,
  });
  for (const a of flagged) {
    if (!seen.has(a.slug)) {
      ordered.push(a);
      seen.add(a.slug);
    }
    if (ordered.length >= limit) return ordered;
  }
  const { articles: latest } = await findArticles({ limit });
  for (const a of latest) {
    if (!seen.has(a.slug)) {
      ordered.push(a);
      seen.add(a.slug);
    }
    if (ordered.length >= limit) break;
  }
  return ordered.slice(0, limit);
}

export async function getArticlesByCategory(
  slug: string,
  page = 1,
  limit = 10
): Promise<PaginatedArticles> {
  const result = await findArticles({
    where: { "category.slug": { equals: slug } },
    limit,
    page,
  });
  return { ...result, page };
}

export async function getTagBySlug(slug: string): Promise<Tag | undefined> {
  const payload = await db();
  const result = await payload.find({
    collection: "tags",
    where: { slug: { equals: slug } },
    limit: 1,
    depth: 1,
  });
  return result.docs[0] ? mapTag(result.docs[0]) : undefined;
}

export async function getTagNameBySlug(tagSlug: string): Promise<string | null> {
  const canonical = await getTagBySlug(tagSlug);
  if (canonical) return canonical.name;
  const all = await getAllArticles(1000);
  const bySlug = new Map<string, string>();
  for (const a of all) {
    for (const t of a.tags) bySlug.set(slugify(t), t);
  }
  return bySlug.get(tagSlug) ?? null;
}

export async function getTags(): Promise<string[]> {
  const payload = await db();
  const [tagResult, all] = await Promise.all([
    payload.find({ collection: "tags", sort: "name", limit: 500, depth: 0 }),
    getAllArticles(1000),
  ]);
  const names = new Map<string, string>();
  for (const tag of tagResult.docs) names.set(tag.slug, tag.name);
  for (const article of all) {
    for (const tag of article.tags) names.set(slugify(tag), tag);
  }
  return [...names.values()].sort((a, b) => a.localeCompare(b, "pt-BR"));
}

export async function getArticlesByTag(
  tagSlug: string,
  page = 1,
  limit = 10
): Promise<{ tag: Tag; result: PaginatedArticles } | null> {
  const tag = await getTagBySlug(tagSlug);
  const original = tag?.name ?? (await getTagNameBySlug(tagSlug));
  if (!original) return null;

  const all = await getAllArticles(2000);
  const filtered = all.filter((article) => articleMatchesTag(article, tagSlug));
  const paginated = paginateSearchResults(filtered, page, limit);
  return {
    tag: tag ?? {
      slug: tagSlug,
      name: original,
    },
    result: {
      articles: paginated.items,
      page,
      totalDocs: paginated.totalDocs,
      totalPages: paginated.totalPages,
    },
  };
}

export interface SearchArticleOptions {
  q?: string;
  category?: string;
  author?: string;
  tag?: string;
  from?: string;
  to?: string;
  sort?: SearchSort;
  page?: number;
  limit?: number;
}

async function articleViewsBySlug(): Promise<Map<string, number>> {
  const payload = await db();
  try {
    const result = await payload.find({
      collection: "article-views",
      depth: 0,
      limit: 2000,
      overrideAccess: true,
    });
    return new Map(
      result.docs.map((view) => [
        view.slug,
        typeof view.count === "number" ? view.count : 0,
      ])
    );
  } catch {
    return new Map();
  }
}

export async function searchArticles(
  optionsOrQuery: SearchArticleOptions | string,
  legacyPage = 1,
  legacyLimit = 10
): Promise<PaginatedArticles> {
  const options =
    typeof optionsOrQuery === "string"
      ? { q: optionsOrQuery, page: legacyPage, limit: legacyLimit }
      : optionsOrQuery;
  const filters: Where[] = [];

  if (options.category) {
    filters.push({ "category.slug": { equals: options.category } });
  }
  if (options.author) {
    filters.push({ "author.slug": { equals: options.author } });
  }
  if (options.from) {
    filters.push({
      publishedAt: { greater_than_equal: `${options.from}T00:00:00-03:00` },
    });
  }
  if (options.to) {
    filters.push({
      publishedAt: { less_than_equal: `${options.to}T23:59:59-03:00` },
    });
  }

  const [{ articles }, viewsBySlug] = await Promise.all([
    findArticles({
      where: filters.length > 0 ? { and: filters } : undefined,
      limit: 2000,
      page: 1,
      sort: "-publishedAt",
    }),
    articleViewsBySlug(),
  ]);

  const tagFiltered = options.tag
    ? articles.filter((article) => articleMatchesTag(article, options.tag as string))
    : articles;
  const ordered = sortArticlesForSearch(
    tagFiltered,
    options.sort ?? "relevance",
    viewsBySlug,
    options.q ?? ""
  );
  const paginated = paginateSearchResults(
    ordered,
    options.page ?? 1,
    options.limit ?? 10
  );

  return {
    articles: paginated.items,
    page: paginated.page,
    totalDocs: paginated.totalDocs,
    totalPages: paginated.totalPages,
  };
}

export async function getArticlesByDateRange(
  fromISO: string,
  toISO: string,
  page = 1,
  limit = 10
): Promise<PaginatedArticles> {
  const result = await findArticles({
    where: {
      and: [
        { publishedAt: { greater_than_equal: fromISO } },
        { publishedAt: { less_than: toISO } },
      ],
    },
    limit,
    page,
  });
  return { ...result, page };
}

export async function getArchiveMonths(): Promise<ArchiveMonth[]> {
  const articles = await getAllArticles(2000);
  const counts = new Map<string, number>();
  for (const article of articles) {
    const date = new Date(article.publishedAt);
    const year = String(date.getFullYear());
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const key = `${year}-${month}`;
    counts.set(key, (counts.get(key) ?? 0) + 1);
  }

  return [...counts.entries()]
    .sort(([a], [b]) => b.localeCompare(a))
    .map(([key, count]) => {
      const [year, month] = key.split("-");
      const label = new Intl.DateTimeFormat("pt-BR", {
        month: "long",
        year: "numeric",
        timeZone: "America/Maceio",
      }).format(new Date(`${year}-${month}-01T12:00:00-03:00`));
      return { year, month, label, count };
    });
}

export async function getArchiveYears(): Promise<ArchiveYear[]> {
  const months = await getArchiveMonths();
  const years = new Map<string, ArchiveYear>();

  for (const month of months) {
    const current = years.get(month.year) ?? {
      year: month.year,
      count: 0,
      months: [],
    };
    current.count += month.count;
    current.months.push(month);
    years.set(month.year, current);
  }

  return [...years.values()].sort((a, b) => b.year.localeCompare(a.year));
}

export interface HomepageData {
  hero: Article;
  heroRelated: Article[];
  secondary: Article[];
  sections: { category: Category; articles: Article[] }[];
  mostRead: Article[];
  ticker: TickerItem[];
}

const FALLBACK_HOME_SECTION_SLUGS = [
  "governo",
  "alese",
  "eleicoes",
  "prefeituras",
];

export async function getTickerItems(limit = 6): Promise<TickerItem[]> {
  const payload = await db();
  const home = await payload.findGlobal({ slug: "homepage", depth: 1 });

  if (home.tickerMode === "breaking") {
    const now = new Date().toISOString();
    const result = await payload.find({
      collection: "breaking-news",
      where: {
        and: [
          { active: { equals: true } },
          {
            or: [
              { startsAt: { exists: false } },
              { startsAt: { less_than_equal: now } },
            ],
          },
          {
            or: [
              { endsAt: { exists: false } },
              { endsAt: { greater_than_equal: now } },
            ],
          },
        ],
      },
      sort: "-priority",
      limit,
      depth: 1,
    });
    const items = result.docs.map((item) => {
      const article =
        typeof item.article === "object" && item.article
          ? (item.article as PayloadArticle)
          : undefined;
      return {
        title: item.title,
        href: article?.slug ? `/noticia/${article.slug}` : item.url || "/",
      };
    });
    if (items.length > 0) return items;
  }

  const latest = await getAllArticles(limit);
  return latest.map((article) => ({
    title: article.title,
    href: `/noticia/${article.slug}`,
  }));
}

export async function getHomepageData(): Promise<HomepageData | null> {
  const payload = await db();
  const [latest, home] = await Promise.all([
    getAllArticles(24),
    payload.findGlobal({ slug: "homepage", depth: 1 }),
  ]);
  if (latest.length === 0) return null;

  const configuredHero = await getPublishedArticleFromRelation(home.heroArticle);
  const { articles: mancheteFlagged } = await findArticles({
    where: { manchete: { equals: true } },
    limit: 1,
  });
  const hero = configuredHero ?? mancheteFlagged[0] ?? latest[0];

  const seen = new Set([hero.slug]);
  const configuredRelated = (
    await getPublishedArticlesFromRelations(home.heroRelated, 3)
  ).filter((a) => {
    if (seen.has(a.slug)) return false;
    seen.add(a.slug);
    return true;
  });
  const relatedFallback = latest.filter((a) => !seen.has(a.slug));
  const heroRelated = [
    ...configuredRelated,
    ...relatedFallback.slice(0, 3 - configuredRelated.length),
  ];
  heroRelated.forEach((a) => seen.add(a.slug));

  const configuredSecondary = (
    await getPublishedArticlesFromRelations(home.secondaryArticles, 4)
  ).filter((a) => {
    if (seen.has(a.slug)) return false;
    seen.add(a.slug);
    return true;
  });
  const secondaryFallback = latest.filter((a) => !seen.has(a.slug));
  const secondary = [
    ...configuredSecondary,
    ...secondaryFallback.slice(0, 4 - configuredSecondary.length),
  ];

  const allCategories = await getCategories();
  const configuredSectionSlugs = (home.sectionCategories ?? [])
    .map((value) =>
      typeof value === "object" && value ? (value as PayloadCategory).slug : ""
    )
    .filter(Boolean);
  const sectionSlugs =
    configuredSectionSlugs.length > 0
      ? configuredSectionSlugs
      : FALLBACK_HOME_SECTION_SLUGS;

  const sections = await Promise.all(
    sectionSlugs.flatMap((slug) => {
      const category = allCategories.find((c) => c.slug === slug);
      if (!category) return [];
      return [
        (async () => ({
          category,
          articles: (await getArticlesByCategory(slug, 1, 3)).articles,
        }))(),
      ];
    })
  );

  return {
    hero,
    heroRelated,
    secondary,
    sections: sections.filter((s) => s.articles.length > 0),
    mostRead: await getMostRead(),
    ticker: await getTickerItems(home.tickerLimit ?? 6),
  };
}

export async function getActiveAd(slot: string): Promise<ActiveAd | null> {
  const payload = await db();
  const now = new Date().toISOString();
  const result = await payload.find({
    collection: "ad-campaigns",
    where: {
      and: [
        { slot: { equals: slot } },
        { status: { equals: "active" } },
        {
          or: [
            { startsAt: { exists: false } },
            { startsAt: { less_than_equal: now } },
          ],
        },
        {
          or: [
            { endsAt: { exists: false } },
            { endsAt: { greater_than_equal: now } },
          ],
        },
      ],
    },
    sort: "-priority",
    limit: 1,
    depth: 1,
  });
  return result.docs[0] ? mapAd(result.docs[0]) : null;
}

export async function recordAdEvent(
  campaignID: number,
  slot: string,
  event: "impression" | "click"
): Promise<void> {
  const payload = await db();
  const date = new Date().toISOString().slice(0, 10);
  const key = `${campaignID}:${slot}:${date}`;
  const existing = await payload.find({
    collection: "ad-metrics",
    where: { key: { equals: key } },
    limit: 1,
  });
  const doc = existing.docs[0];
  const field = event === "click" ? "clicks" : "impressions";
  if (doc) {
    await payload.update({
      collection: "ad-metrics",
      id: doc.id,
      data: { [field]: (doc[field] ?? 0) + 1 },
    });
    return;
  }
  await payload.create({
    collection: "ad-metrics",
    data: {
      key,
      campaign: campaignID,
      slot: slot as AdSlotValue,
      date,
      impressions: event === "impression" ? 1 : 0,
      clicks: event === "click" ? 1 : 0,
    },
  });
}
