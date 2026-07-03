import config from "@payload-config";
import { getPayload, type Where } from "payload";
import type {
  Article as PayloadArticle,
  Category as PayloadCategory,
  Columnist as PayloadColumnist,
  Media,
} from "@/payload-types";
import type {
  Article,
  Category,
  Columnist,
  PaginatedArticles,
} from "./types";

// Camada de acesso a conteúdo sobre a Local API do Payload.
// Os componentes consomem apenas os tipos de ./types, nunca os docs crus.

const db = () => getPayload({ config });

function mapArticle(doc: PayloadArticle): Article {
  const category =
    typeof doc.category === "object" ? doc.category : undefined;
  const image = typeof doc.image === "object" ? (doc.image as Media) : undefined;
  return {
    slug: doc.slug,
    title: doc.title,
    subtitle: doc.subtitle,
    categorySlug: category?.slug ?? "",
    categoryName: category?.name ?? "",
    author: doc.author,
    publishedAt: doc.publishedAt,
    image: {
      src: image?.url ?? "",
      alt: image?.alt ?? "",
      caption: image?.caption ?? "",
      credit: image?.credit ?? "",
    },
    body: doc.body,
    tags: (doc.tags ?? []).map((t) => t.tag),
  };
}

function mapCategory(doc: PayloadCategory): Category {
  return {
    slug: doc.slug,
    name: doc.name,
    description: doc.description ?? undefined,
  };
}

function mapColumnist(doc: PayloadColumnist): Columnist {
  const latest =
    typeof doc.latestArticle === "object" && doc.latestArticle
      ? doc.latestArticle
      : undefined;
  return {
    slug: doc.slug,
    name: doc.name,
    role: doc.role,
    initials: doc.initials,
    avatarClass: doc.avatarClass ?? "bg-brand",
    latestTitle: doc.latestTitle,
    latestSlug: latest?.slug,
  };
}

async function findArticles(options: {
  where?: Where;
  limit?: number;
  page?: number;
}): Promise<{ articles: Article[]; totalPages: number; totalDocs: number }> {
  const payload = await db();
  const result = await payload.find({
    collection: "articles",
    where: options.where,
    limit: options.limit ?? 20,
    page: options.page,
    sort: "-publishedAt",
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

export async function getArticleBySlug(
  slug: string
): Promise<Article | undefined> {
  const { articles } = await findArticles({
    where: { slug: { equals: slug } },
    limit: 1,
  });
  return articles[0];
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

export async function getColumnists(): Promise<Columnist[]> {
  const payload = await db();
  const result = await payload.find({
    collection: "columnists",
    limit: 20,
    depth: 1,
  });
  return result.docs.map(mapColumnist);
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

export async function getMostRead(): Promise<Article[]> {
  const { articles } = await findArticles({
    where: { maisLida: { equals: true } },
    limit: 5,
  });
  if (articles.length > 0) return articles;
  return (await findArticles({ limit: 5 })).articles;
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

export async function searchArticles(
  q: string,
  page = 1,
  limit = 10
): Promise<PaginatedArticles> {
  const result = await findArticles({
    where: {
      or: [
        { title: { like: q } },
        { subtitle: { like: q } },
        { author: { like: q } },
      ],
    },
    limit,
    page,
  });
  return { ...result, page };
}

export interface HomepageData {
  hero: Article;
  heroRelated: Article[];
  secondary: Article[];
  sections: { category: Category; articles: Article[] }[];
  mostRead: Article[];
  ticker: Article[];
}

const HOME_SECTION_SLUGS = ["governo", "alese", "eleicoes", "prefeituras"];

export async function getHomepageData(): Promise<HomepageData | null> {
  const latest = await getAllArticles(20);
  if (latest.length === 0) return null;

  const { articles: mancheteFlagged } = await findArticles({
    where: { manchete: { equals: true } },
    limit: 1,
  });
  const hero = mancheteFlagged[0] ?? latest[0];

  const rest = latest.filter((a) => a.slug !== hero.slug);
  const heroRelated = rest.slice(0, 3);
  const secondary = rest.slice(3, 7);

  const allCategories = await getCategories();
  const sections = await Promise.all(
    HOME_SECTION_SLUGS.flatMap((slug) => {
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
    ticker: latest.slice(0, 6),
  };
}
