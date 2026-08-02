import type {
  AdCampaign as PayloadAdCampaign,
  Article as PayloadArticle,
  Author as PayloadAuthor,
  Category as PayloadCategory,
  Media,
  Tag as PayloadTag,
} from "@/payload-types";
import { estimateReadingTimeMinutes } from "./lexical";
import { slugify } from "./slug";
import type { ActiveAd, Article, ArticleBody, Author, Category, Tag } from "./types";

// Tradução dos documentos do Payload para os tipos que o site consome.
//
// Vive fora de content.ts (que importa o Payload em runtime) para poder ser
// testado isoladamente. O ponto delicado destas funções é lidar com relações
// que podem vir populadas (objeto) ou apenas como id (número) conforme o
// `depth` da consulta — se isso for tratado errado, a matéria aparece no site
// sem autor, sem editoria ou sem foto.

export function mediaImage(
  doc: unknown
): { src: string; alt: string } | undefined {
  if (!doc || typeof doc !== "object") return undefined;
  const media = doc as Media;
  return { src: media.url ?? "", alt: media.alt ?? "" };
}

const emptyBody = {
  root: {
    type: "root",
    children: [],
    direction: null,
    format: "",
    indent: 0,
    version: 1,
  },
} as ArticleBody;

function relationTags(value: unknown): { name: string; slug: string }[] {
  if (!Array.isArray(value)) return [];
  return value
    .map((item) => (typeof item === "object" && item ? (item as PayloadTag) : undefined))
    .filter((item): item is PayloadTag => Boolean(item?.name && item.slug))
    .map((item) => ({ name: item.name, slug: item.slug }));
}

export function mapArticle(doc: PayloadArticle): Article {
  const category = typeof doc.category === "object" ? doc.category : undefined;
  const image = typeof doc.image === "object" ? (doc.image as Media) : undefined;
  const author =
    typeof doc.author === "object" ? (doc.author as PayloadAuthor) : undefined;
  const canonicalTags = relationTags(
    (doc as PayloadArticle & { canonicalTags?: unknown }).canonicalTags
  );
  const legacyTags = (doc.tags ?? []).map((t) => t.tag);
  const tags = [
    ...canonicalTags.map((tag) => tag.name),
    ...legacyTags.filter(
      (tag) => !canonicalTags.some((canonical) => canonical.slug === slugify(tag))
    ),
  ];
  const body = (doc.body ?? emptyBody) as ArticleBody;
  const ogImage =
    doc.meta && typeof doc.meta.image === "object" && doc.meta.image
      ? (doc.meta.image as Media).url ?? undefined
      : undefined;
  return {
    slug: doc.slug,
    title: doc.title,
    subtitle: doc.subtitle ?? "",
    categorySlug: category?.slug ?? "",
    categoryName: category?.name ?? "",
    author: author?.name ?? "",
    authorSlug: author?.slug,
    authorRole: author?.role ?? undefined,
    publishedAt: doc.publishedAt ?? doc.createdAt,
    updatedAt: doc.updatedAt,
    readingTimeMinutes: estimateReadingTimeMinutes(body),
    image: {
      src: image?.url ?? "",
      alt: image?.alt ?? "",
      caption: image?.caption ?? "",
      credit: image?.credit ?? "",
    },
    body,
    tags,
    tagSlugs: [
      ...new Set([
        ...canonicalTags.map((tag) => tag.slug),
        ...legacyTags.map((tag) => slugify(tag)),
      ]),
    ],
    metaTitle: doc.meta?.title ?? undefined,
    metaDescription: doc.meta?.description ?? undefined,
    ogImage,
  };
}

export function mapTag(doc: PayloadTag): Tag {
  return {
    slug: doc.slug,
    name: doc.name,
    description: doc.description ?? undefined,
    seoTitle: doc.meta?.title ?? undefined,
    seoDescription: doc.meta?.description ?? undefined,
    socialImage: mediaImage(doc.meta?.image),
  };
}

export function mapCategory(doc: PayloadCategory): Category {
  return {
    slug: doc.slug,
    name: doc.name,
    description: doc.description ?? undefined,
    seoTitle: doc.meta?.title ?? undefined,
    seoDescription: doc.meta?.description ?? undefined,
    socialImage: mediaImage(doc.meta?.image),
  };
}

export function mapAuthor(doc: PayloadAuthor): Author {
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
    seoTitle: doc.meta?.title ?? undefined,
    seoDescription: doc.meta?.description ?? undefined,
    socialImage: mediaImage(doc.meta?.image),
  };
}

export function mapAd(doc: PayloadAdCampaign): ActiveAd {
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
