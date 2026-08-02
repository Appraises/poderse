import type {
  CollectionAfterChangeHook,
  CollectionBeforeChangeHook,
  CollectionBeforeValidateHook,
  CollectionConfig,
} from "payload";
import { revalidatePath } from "next/cache";
import {
  canCreateArticle,
  canReadArticle,
  canUpdateArticle,
  isAdmin,
  linkedAuthorID,
  PUBLISHER_ROLES,
  roleOf,
} from "@/lib/access";
import {
  EDITORIAL_STATUS_OPTIONS,
  editorialStatusLabel,
  missingFieldsForEditorialStatus,
  normalizeEditorialStatus,
} from "@/lib/editorialWorkflow";
import { lexicalToPlainText } from "@/lib/lexical";
import { formatSlugHook } from "@/lib/slug";

const populateSearchText: CollectionBeforeChangeHook = ({ data, originalDoc }) => {
  const sourceTags = data.tags ?? originalDoc?.tags;
  const tags = Array.isArray(sourceTags)
    ? sourceTags
        .map((t: { tag?: string } | null) => t?.tag)
        .filter((t): t is string => Boolean(t))
    : [];
  const body = lexicalToPlainText(data.body ?? originalDoc?.body);
  data.searchText = [
    data.title ?? originalDoc?.title,
    data.subtitle ?? originalDoc?.subtitle,
    ...tags,
    body,
  ]
    .filter(Boolean)
    .join(" ")
    .toLowerCase();
  return data;
};

const normalizeEditorialStatusHook: CollectionBeforeValidateHook = ({
  data,
  originalDoc,
}) => {
  if (!data) return data;
  const current = normalizeEditorialStatus(
    data.editorialStatus ?? originalDoc?.editorialStatus
  );
  data.editorialStatus = data._status === "published" ? "published" : current;
  if (data.editorialStatus === "published" && !data.publishedAt) {
    data.publishedAt = originalDoc?.publishedAt ?? new Date().toISOString();
  }
  return data;
};

const enforceEditorialRules: CollectionBeforeChangeHook = ({
  data,
  originalDoc,
  req,
}) => {
  if (req.context?.seed === true) {
    data.editorialStatus = normalizeEditorialStatus(data.editorialStatus);
    if (data._status === "published") data.editorialStatus = "published";
    return data;
  }

  const user = req.user;
  const role = roleOf(user);
  const authorID = linkedAuthorID(user);

  if ((role === "reporter" || role === "colunista") && authorID) {
    data.author = authorID;
  }

  const canPublish = Boolean(role && PUBLISHER_ROLES.includes(role));
  if (!canPublish) {
    if (data._status === "published") data._status = "draft";
    if (
      data.editorialStatus === "approved" ||
      data.editorialStatus === "published"
    ) {
      data.editorialStatus = "review";
    }
  }

  data.editorialStatus = normalizeEditorialStatus(
    data.editorialStatus ?? originalDoc?.editorialStatus
  );

  if (data.editorialStatus === "published" && canPublish) {
    data._status = "published";
  }
  if (data._status === "published") {
    data.editorialStatus = "published";
  } else if (!data.editorialStatus) {
    data.editorialStatus = "writing";
  }

  const merged = { ...(originalDoc ?? {}), ...data };
  const missing = missingFieldsForEditorialStatus(merged);
  if (missing.length > 0) {
    throw new Error(
      `Para enviar para revisão ou publicar, preencha: ${missing.join(", ")}.`
    );
  }

  return data;
};

function relationID(value: unknown): number | undefined {
  if (!value) return undefined;
  if (typeof value === "number") return value;
  if (typeof value === "string") {
    const id = Number(value);
    return Number.isFinite(id) ? id : undefined;
  }
  if (typeof value === "object") {
    const id = (value as { id?: unknown }).id;
    return relationID(id);
  }
  return undefined;
}

async function notifyUsers({
  article,
  kind,
  message,
  recipients,
  req,
  title,
}: {
  article: Record<string, unknown>;
  kind: "submitted-review" | "review-comment" | "approved" | "published";
  message: string;
  recipients: number[];
  req: Parameters<CollectionAfterChangeHook>[0]["req"];
  title: string;
}) {
  const articleID = relationID(article.id);
  if (!articleID || recipients.length === 0) return;
  const articleAuthor = relationID(article.author);
  const actionHref = `/admin/collections/articles/${articleID}`;
  const uniqueRecipients = [...new Set(recipients)];

  for (const recipient of uniqueRecipients) {
    try {
      await req.payload.create({
        collection: "editorial-notifications",
        overrideAccess: true,
        data: {
          title,
          message,
          kind,
          article: articleID,
          articleAuthor,
          recipient,
          actionHref,
        },
      });
    } catch {
      // Notificação interna não pode impedir a matéria de ser salva.
    }
  }
}

async function editorUserIDs(req: Parameters<CollectionAfterChangeHook>[0]["req"]) {
  const result = await req.payload.find({
    collection: "users",
    depth: 0,
    limit: 100,
    overrideAccess: true,
    where: { role: { in: ["admin", "editor-chefe", "editor"] } },
  });
  return result.docs.map((user) => user.id);
}

async function authorUserIDs(
  req: Parameters<CollectionAfterChangeHook>[0]["req"],
  authorID: number | undefined
) {
  if (!authorID) return [];
  const result = await req.payload.find({
    collection: "users",
    depth: 0,
    limit: 20,
    overrideAccess: true,
    where: { author: { equals: authorID } },
  });
  return result.docs.map((user) => user.id);
}

const recordEditorialActivity: CollectionAfterChangeHook = async ({
  doc,
  operation,
  previousDoc,
  req,
}) => {
  if (req.context?.seed === true) return doc;

  const articleID = relationID(doc.id);
  if (!articleID) return doc;

  const articleAuthor = relationID(doc.author);
  const previousStatus = previousDoc
    ? normalizeEditorialStatus(previousDoc.editorialStatus)
    : undefined;
  const nextStatus = normalizeEditorialStatus(doc.editorialStatus);
  const noteChanged =
    operation === "update" &&
    String(previousDoc?.reviewNotes ?? "").trim() !==
      String(doc.reviewNotes ?? "").trim() &&
    Boolean(String(doc.reviewNotes ?? "").trim());
  const statusChanged = operation === "create" || previousStatus !== nextStatus;

  if (statusChanged || noteChanged) {
    try {
      await req.payload.create({
        collection: "editorial-events",
        overrideAccess: true,
        data: {
          title:
            operation === "create"
              ? `Matéria criada: ${doc.title}`
              : noteChanged && !statusChanged
                ? `Comentário de revisão: ${doc.title}`
                : `Status alterado: ${doc.title}`,
          article: articleID,
          articleAuthor,
          actor: req.user?.id,
          action:
            operation === "create"
              ? "created"
              : noteChanged && !statusChanged
                ? "review-note"
                : "status-change",
          previousStatus,
          nextStatus,
          comment: noteChanged ? doc.reviewNotes : undefined,
        },
      });
    } catch {
      // Histórico não deve bloquear a edição da matéria.
    }
  }

  const actorID = req.user?.id;
  if (statusChanged && nextStatus === "review" && previousStatus !== "review") {
    const recipients = (await editorUserIDs(req)).filter((id) => id !== actorID);
    await notifyUsers({
      article: doc,
      kind: "submitted-review",
      message: `${doc.title} entrou em revisão.`,
      recipients,
      req,
      title: "Matéria aguardando revisão",
    });
  }

  if (articleAuthor && (noteChanged || nextStatus === "approved" || nextStatus === "published")) {
    const recipients = (await authorUserIDs(req, articleAuthor)).filter(
      (id) => id !== actorID
    );
    const statusMessage =
      nextStatus === "approved" || nextStatus === "published"
        ? `Sua matéria "${doc.title}" agora está ${editorialStatusLabel(nextStatus).toLowerCase()}.`
        : `Há um novo comentário de revisão em "${doc.title}".`;
    await notifyUsers({
      article: doc,
      kind:
        nextStatus === "published"
          ? "published"
          : nextStatus === "approved"
            ? "approved"
            : "review-comment",
      message: statusMessage,
      recipients,
      req,
      title:
        nextStatus === "published"
          ? "Matéria publicada"
          : nextStatus === "approved"
            ? "Matéria aprovada"
            : "Comentário de revisão",
    });
  }

  return doc;
};

function revalidateSite() {
  try {
    revalidatePath("/", "layout");
  } catch {
    // Outside a running Next server, e.g. seed.
  }
}

export const Articles: CollectionConfig = {
  slug: "articles",
  labels: { singular: "Matéria", plural: "Matérias" },
  access: {
    read: canReadArticle,
    create: canCreateArticle,
    update: canUpdateArticle,
    delete: isAdmin,
  },
  admin: {
    group: "Redação",
    useAsTitle: "title",
    defaultColumns: [
      "title",
      "category",
      "author",
      "editorialStatus",
      "publishedAt",
      "_status",
    ],
    preview: (doc) =>
      `/preview?secret=${process.env.PREVIEW_SECRET ?? ""}&slug=${
        typeof doc?.slug === "string" ? doc.slug : ""
      }`,
  },
  defaultSort: "-publishedAt",
  versions: {
    drafts: true,
    maxPerDoc: 20,
  },
  hooks: {
    beforeValidate: [normalizeEditorialStatusHook],
    beforeChange: [enforceEditorialRules, populateSearchText],
    afterChange: [recordEditorialActivity, revalidateSite],
    afterDelete: [revalidateSite],
  },
  fields: [
    {
      type: "tabs",
      tabs: [
        {
          label: "Matéria",
          description: "O texto que vai ao ar.",
          fields: [
            {
              name: "title",
              label: "Título",
              type: "text",
              required: true,
            },
            {
              name: "subtitle",
              label: "Linha fina",
              type: "textarea",
              admin: {
                description:
                  "Obrigatória a partir de revisão. Em pauta e apuração pode ficar em branco.",
              },
            },
            {
              name: "image",
              label: "Imagem principal",
              type: "upload",
              relationTo: "media",
              admin: {
                description:
                  "Obrigatória a partir de revisão. Em pauta e apuração pode ficar em branco.",
              },
            },
            {
              name: "body",
              label: "Corpo da matéria",
              type: "richText",
              admin: {
                description:
                  "Obrigatório a partir de revisão. Digite '/' para inserir vídeo, post, olho ou galeria.",
              },
            },
            {
              name: "canonicalTags",
              label: "Tags canônicas",
              type: "relationship",
              relationTo: "tags",
              hasMany: true,
              admin: {
                description:
                  "Use para SEO, arquivo e páginas de descoberta. Tags legadas seguem como fallback.",
              },
            },
            {
              name: "tags",
              label: "Tags legadas",
              type: "array",
              labels: { singular: "Tag", plural: "Tags" },
              fields: [
                {
                  name: "tag",
                  type: "text",
                  required: true,
                },
              ],
            },
          ],
        },
        {
          label: "Publicação",
          description: "Onde entra, quem assina e quando vai ao ar.",
          fields: [
            {
              name: "category",
              label: "Editoria",
              type: "relationship",
              relationTo: "categories",
              admin: {
                description: "Obrigatória a partir de revisão.",
              },
            },
            {
              name: "author",
              label: "Autor(a)",
              type: "relationship",
              relationTo: "authors",
              required: true,
              defaultValue: ({ req }) => linkedAuthorID(req?.user),
              admin: {
                description:
                  "Quem assina a matéria. Repórteres e colunistas ficam vinculados ao próprio perfil.",
              },
            },
            {
              name: "publishedAt",
              label: "Data de publicação",
              type: "date",
              defaultValue: () => new Date().toISOString(),
              admin: {
                date: { pickerAppearance: "dayAndTime" },
                description:
                  "Obrigatória para publicar. Se publicar sem preencher, usamos o horário atual.",
              },
            },
            {
              name: "slug",
              label: "Endereço da matéria (slug)",
              type: "text",
              required: true,
              unique: true,
              index: true,
              hooks: { beforeValidate: [formatSlugHook("title")] },
              admin: {
                description:
                  "Preenchido sozinho a partir do título. Evite alterar depois de publicar.",
              },
            },
          ],
        },
        {
          label: "SEO e redes",
          description:
            "Opcional. Em branco, usamos o título e a linha fina da matéria.",
          fields: [
            {
              name: "meta",
              label: " ",
              type: "group",
              fields: [
                { name: "title", label: "Título para o Google", type: "text" },
                {
                  name: "description",
                  label: "Descrição para o Google",
                  type: "textarea",
                },
                {
                  name: "image",
                  label: "Imagem de compartilhamento",
                  type: "upload",
                  relationTo: "media",
                  admin: {
                    description:
                      "Aparece ao compartilhar no WhatsApp, X e Facebook.",
                  },
                },
              ],
            },
          ],
        },
      ],
    },
    {
      name: "editorialStatus",
      label: "Status editorial",
      type: "select",
      required: true,
      defaultValue: "writing",
      options: [...EDITORIAL_STATUS_OPTIONS],
      admin: {
        position: "sidebar",
        description:
          "Fluxo da redação: pauta, apuração, escrita, revisão, aprovação e publicação.",
      },
    },
    {
      name: "reviewNotes",
      label: "Notas da revisão",
      type: "textarea",
      admin: {
        position: "sidebar",
        description: "Recado do editor para quem escreveu. Não aparece no site.",
      },
    },
    {
      name: "searchText",
      type: "textarea",
      admin: { hidden: true },
    },
    {
      name: "manchete",
      label: "Manchete da home",
      type: "checkbox",
      defaultValue: false,
      admin: {
        position: "sidebar",
        description:
          "Só vale se a capa não tiver manchete escolhida em Home -> Destaques.",
      },
    },
    {
      name: "maisLida",
      label: "Forçar em Mais lidas",
      type: "checkbox",
      defaultValue: false,
      admin: {
        position: "sidebar",
        description:
          "Normalmente o bloco se monta pela audiência real. Use só para destacar algo sem acessos ainda.",
      },
    },
  ],
};
