import config from "@payload-config";
import { getPayload, type Where } from "payload";
import { slugify } from "./slug";
import type {
  AdCampaign as PayloadAdCampaign,
  Article as PayloadArticle,
  Author as PayloadAuthor,
  Category as PayloadCategory,
  Media,
} from "@/payload-types";
import type {
  ActiveAd,
  ArchiveMonth,
  Article,
  Author,
  Category,
  Columnist,
  PaginatedArticles,
  SiteSettings,
  TickerItem,
} from "./types";

const db = () => getPayload({ config });
type AdSlotValue = PayloadAdCampaign["slot"];

function mediaImage(doc: unknown): { src: string; alt: string } | undefined {
  if (!doc || typeof doc !== "object") return undefined;
  const media = doc as Media;
  return { src: media.url ?? "", alt: media.alt ?? "" };
}

function mapArticle(doc: PayloadArticle): Article {
  const category =
    typeof doc.category === "object" ? doc.category : undefined;
  const image = typeof doc.image === "object" ? (doc.image as Media) : undefined;
  const author =
    typeof doc.author === "object" ? (doc.author as PayloadAuthor) : undefined;
  const ogImage =
    doc.meta && typeof doc.meta.image === "object" && doc.meta.image
      ? (doc.meta.image as Media).url ?? undefined
      : undefined;
  return {
    slug: doc.slug,
    title: doc.title,
    subtitle: doc.subtitle,
    categorySlug: category?.slug ?? "",
    categoryName: category?.name ?? "",
    author: author?.name ?? "",
    authorSlug: author?.slug,
    authorRole: author?.role ?? undefined,
    publishedAt: doc.publishedAt,
    image: {
      src: image?.url ?? "",
      alt: image?.alt ?? "",
      caption: image?.caption ?? "",
      credit: image?.credit ?? "",
    },
    body: doc.body,
    tags: (doc.tags ?? []).map((t) => t.tag),
    metaTitle: doc.meta?.title ?? undefined,
    metaDescription: doc.meta?.description ?? undefined,
    ogImage,
  };
}

function mapCategory(doc: PayloadCategory): Category {
  return {
    slug: doc.slug,
    name: doc.name,
    description: doc.description ?? undefined,
  };
}

function mapAuthor(doc: PayloadAuthor): Author {
  return {
    slug: doc.slug,
    name: doc.name,
    role: doc.role,
    bio: doc.bio ?? undefined,
    initials: doc.initials,
    avatarClass: doc.avatarClass ?? "bg-brand",
    isColumnist: Boolean(doc.isColumnist),
    email: doc.email ?? undefined,
    photo: mediaImage(doc.photo),
  };
}

function mapAd(doc: PayloadAdCampaign): ActiveAd {
  return {
    id: doc.id,
    title: doc.title,
    advertiser: doc.advertiser,
    provider: (doc.provider ?? "internal") as "internal" | "google",
    googleAdUnit: doc.googleAdUnit ?? undefined,
    targetUrl: doc.targetUrl ?? undefined,
    image: mediaImage(doc.image),
    mobileImage: mediaImage(doc.mobileImage),
  };
}

function isPublishedDoc(doc: PayloadArticle): boolean {
  return (
    doc._status === "published" &&
    new Date(doc.publishedAt).getTime() <= Date.now()
  );
}

function publishedWhere(extra?: Where): Where {
  const base: Where = {
    and: [
      { _status: { equals: "published" } },
      { publishedAt: { less_than_equal: new Date().toISOString() } },
    ],
  };
  return extra ? { and: [base, extra] } : base;
}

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
  const { articles: sameCategory } = await findArticles({
    where: {
      and: [
        { "category.slug": { equals: article.categorySlug } },
        { slug: { not_equals: article.slug } },
      ],
    },
    limit,
  });
  if (sameCategory.length >= limit) return sameCategory;

  const { articles: fillers } = await findArticles({
    where: { slug: { not_equals: article.slug } },
    limit: limit + sameCategory.length,
  });
  const merged = [
    ...sameCategory,
    ...fillers.filter((f) => !sameCategory.some((s) => s.slug === f.slug)),
  ];
  return merged.slice(0, limit);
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

export async function getTagNameBySlug(tagSlug: string): Promise<string | null> {
  const all = await getAllArticles(1000);
  const bySlug = new Map<string, string>();
  for (const a of all) {
    for (const t of a.tags) bySlug.set(slugify(t), t);
  }
  return bySlug.get(tagSlug) ?? null;
}

export async function getTags(): Promise<string[]> {
  const all = await getAllArticles(1000);
  return [...new Set(all.flatMap((a) => a.tags))].sort((a, b) =>
    a.localeCompare(b, "pt-BR")
  );
}

export async function getArticlesByTag(
  tagSlug: string,
  page = 1,
  limit = 10
): Promise<{ tag: string; result: PaginatedArticles } | null> {
  const original = await getTagNameBySlug(tagSlug);
  if (!original) return null;

  const result = await findArticles({
    where: { "tags.tag": { equals: original } },
    limit,
    page,
  });
  return { tag: original, result: { ...result, page } };
}

export interface SearchArticleOptions {
  q?: string;
  category?: string;
  author?: string;
  tag?: string;
  from?: string;
  to?: string;
  sort?: "newest" | "oldest";
  page?: number;
  limit?: number;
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
  const payload = await db();
  const filters: Where[] = [];
  const term = (options.q ?? "").trim().toLowerCase();

  if (term) {
    const authorMatches = await payload.find({
      collection: "authors",
      where: { name: { like: term } },
      limit: 20,
      depth: 0,
    });
    const authorIds = authorMatches.docs.map((a) => a.id);
    const or: Where[] = [{ searchText: { like: term } }];
    if (authorIds.length > 0) or.push({ author: { in: authorIds } });
    filters.push({ or });
  }

  if (options.category) {
    filters.push({ "category.slug": { equals: options.category } });
  }
  if (options.author) {
    filters.push({ "author.slug": { equals: options.author } });
  }
  if (options.tag) {
    const tagName = await getTagNameBySlug(options.tag);
    if (tagName) filters.push({ "tags.tag": { equals: tagName } });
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

  const result = await findArticles({
    where: filters.length > 0 ? { and: filters } : undefined,
    limit: options.limit ?? 10,
    page: options.page ?? 1,
    sort: options.sort === "oldest" ? "publishedAt" : "-publishedAt",
  });
  return { ...result, page: options.page ?? 1 };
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
