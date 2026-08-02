import type { Payload, Where } from "payload";
import type { Article, User } from "@/payload-types";
import { lexicalToPlainText } from "./lexical";
import { linkedAuthorID, roleOf } from "./access";

export const EDITORIAL_STATUS_OPTIONS = [
  { label: "Pauta", value: "pitch" },
  { label: "Em apuração", value: "reporting" },
  { label: "Escrevendo", value: "writing" },
  { label: "Em revisão", value: "review" },
  { label: "Aprovada", value: "approved" },
  { label: "Publicada", value: "published" },
] as const;

export type EditorialStatus = (typeof EDITORIAL_STATUS_OPTIONS)[number]["value"];
export type LegacyEditorialStatus = "draft" | "review" | "approved" | "published";
export type AnyEditorialStatus = EditorialStatus | LegacyEditorialStatus;

export const EDITORIAL_STATUS_VALUES = EDITORIAL_STATUS_OPTIONS.map(
  (option) => option.value
);

const statusLabels = new Map(
  EDITORIAL_STATUS_OPTIONS.map((option) => [option.value, option.label])
);

const productionStatuses = new Set<EditorialStatus>([
  "pitch",
  "reporting",
  "writing",
]);

const completeArticleStatuses = new Set<EditorialStatus>([
  "review",
  "approved",
  "published",
]);

export function normalizeEditorialStatus(
  value: unknown,
  fallback: EditorialStatus = "writing"
): EditorialStatus {
  if (value === "draft") return "writing";
  if (typeof value === "string" && EDITORIAL_STATUS_VALUES.includes(value as EditorialStatus)) {
    return value as EditorialStatus;
  }
  return fallback;
}

export function editorialStatusLabel(value: unknown): string {
  return statusLabels.get(normalizeEditorialStatus(value)) ?? "Escrevendo";
}

export function isProductionEditorialStatus(value: unknown): boolean {
  return productionStatuses.has(normalizeEditorialStatus(value));
}

export function isReviewEditorialStatus(value: unknown): boolean {
  return normalizeEditorialStatus(value) === "review";
}

export function requiresCompleteArticle(value: unknown): boolean {
  return completeArticleStatuses.has(normalizeEditorialStatus(value));
}

function hasValue(value: unknown): boolean {
  if (typeof value === "string") return value.trim().length > 0;
  if (typeof value === "number") return true;
  if (Array.isArray(value)) return value.length > 0;
  return Boolean(value);
}

export function missingFieldsForEditorialStatus(
  article: Partial<Article> & Record<string, unknown>
): string[] {
  const status = normalizeEditorialStatus(article.editorialStatus);
  if (!requiresCompleteArticle(status)) return [];

  const missing: string[] = [];
  if (!hasValue(article.title)) missing.push("título");
  if (!hasValue(article.subtitle)) missing.push("linha fina");
  if (!hasValue(article.category)) missing.push("editoria");
  if (!hasValue(article.author)) missing.push("autor");
  if (!hasValue(article.image)) missing.push("imagem principal");
  if (!hasValue(article.publishedAt)) missing.push("data de publicação");
  if (!hasValue(article.slug)) missing.push("slug");

  const bodyText = lexicalToPlainText(article.body);
  if (!bodyText) missing.push("corpo da matéria");

  return missing;
}

export interface EditorialKanbanCard {
  id: number | string;
  title: string;
  author: string;
  category: string;
  status: EditorialStatus;
  statusLabel: string;
  updatedAt: string;
  editHref: string;
}

export interface EditorialKanbanColumn {
  status: EditorialStatus;
  label: string;
  cards: EditorialKanbanCard[];
}

export interface EditorialNotificationItem {
  id: number | string;
  title: string;
  message: string;
  createdAt: string;
  readAt?: string | null;
  actionHref?: string | null;
}

type ArticleLike = Pick<Article, "id" | "title" | "updatedAt"> & {
  author?: Article["author"];
  category?: Article["category"];
  editorialStatus?: unknown;
};

function relationName(value: unknown): string {
  return typeof value === "object" && value
    ? String((value as { name?: unknown }).name ?? "")
    : "";
}

export function buildEditorialKanbanColumns(
  articles: ArticleLike[]
): EditorialKanbanColumn[] {
  const columns: EditorialKanbanColumn[] = EDITORIAL_STATUS_OPTIONS.map((option) => ({
    status: option.value,
    label: option.label,
    cards: [],
  }));
  const byStatus = new Map(columns.map((column) => [column.status, column]));

  for (const article of articles) {
    const status = normalizeEditorialStatus(article.editorialStatus);
    byStatus.get(status)?.cards.push({
      id: article.id,
      title: article.title,
      author: relationName(article.author) || "Sem autor",
      category: relationName(article.category) || "Sem editoria",
      status,
      statusLabel: editorialStatusLabel(status),
      updatedAt: article.updatedAt,
      editHref: `/admin/collections/articles/${article.id}`,
    });
  }

  for (const column of columns) {
    column.cards.sort(
      (a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()
    );
  }

  return columns;
}

function articleWhereForUser(user: User | null | undefined): Where | undefined {
  const role = roleOf(user);
  if (role === "reporter" || role === "colunista") {
    const authorID = linkedAuthorID(user);
    return authorID ? { author: { equals: authorID } } : { id: { equals: -1 } };
  }
  return undefined;
}

export async function getEditorialKanbanData(
  payload: Payload,
  user: User | null | undefined
): Promise<EditorialKanbanColumn[]> {
  const result = await payload.find({
    collection: "articles",
    depth: 1,
    draft: true,
    limit: 120,
    overrideAccess: true,
    sort: "-updatedAt",
    where: articleWhereForUser(user),
  });

  return buildEditorialKanbanColumns(result.docs as ArticleLike[]);
}

export async function getUnreadEditorialNotifications(
  payload: Payload,
  user: User | null | undefined,
  limit = 5
): Promise<EditorialNotificationItem[]> {
  if (!user?.id) return [];
  const result = await payload.find({
    collection: "editorial-notifications",
    depth: 0,
    limit,
    overrideAccess: true,
    sort: "-createdAt",
    where: {
      and: [
        { recipient: { equals: user.id } },
        { readAt: { exists: false } },
      ],
    },
  });

  return result.docs.map((doc) => ({
    id: doc.id,
    title: doc.title,
    message: doc.message,
    createdAt: doc.createdAt,
    readAt: doc.readAt,
    actionHref: doc.actionHref,
  }));
}
