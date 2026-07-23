import type { CollectionBeforeChangeHook, CollectionConfig } from "payload";
import { revalidatePath } from "next/cache";
import {
  canCreateArticle,
  canUpdateArticle,
  isAdmin,
  linkedAuthorID,
  PUBLISHER_ROLES,
  roleOf,
} from "@/lib/access";
import { lexicalToPlainText } from "@/lib/lexical";
import { formatSlugHook } from "@/lib/slug";

const populateSearchText: CollectionBeforeChangeHook = ({ data }) => {
  const tags = Array.isArray(data.tags)
    ? data.tags
        .map((t: { tag?: string } | null) => t?.tag)
        .filter((t): t is string => Boolean(t))
    : [];
  const body = lexicalToPlainText(data.body);
  data.searchText = [data.title, data.subtitle, ...tags, body]
    .filter(Boolean)
    .join(" ")
    .toLowerCase();
  return data;
};

const enforceEditorialRules: CollectionBeforeChangeHook = ({ data, req }) => {
  if (req.context?.seed === true) {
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

  if (data._status === "published") {
    data.editorialStatus = "published";
  } else if (!data.editorialStatus) {
    data.editorialStatus = "draft";
  }

  return data;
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
    read: () => true,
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
    beforeChange: [enforceEditorialRules, populateSearchText],
    afterChange: [revalidateSite],
    afterDelete: [revalidateSite],
  },
  fields: [
    {
      name: "title",
      label: "Título",
      type: "text",
      required: true,
    },
    {
      name: "slug",
      label: "Slug (URL)",
      type: "text",
      required: true,
      unique: true,
      index: true,
      hooks: { beforeValidate: [formatSlugHook("title")] },
      admin: {
        description: "Gerado do título; edite se quiser. Não altere após publicar.",
      },
    },
    {
      name: "subtitle",
      label: "Linha fina",
      type: "textarea",
      required: true,
    },
    {
      name: "category",
      label: "Editoria",
      type: "relationship",
      relationTo: "categories",
      required: true,
    },
    {
      name: "author",
      label: "Autor(a)",
      type: "relationship",
      relationTo: "authors",
      required: true,
      defaultValue: ({ req }) => {
        const linked = linkedAuthorID(req?.user);
        return linked;
      },
      admin: {
        description:
          "Quem assina a matéria. Repórteres e colunistas ficam vinculados ao próprio perfil.",
      },
    },
    {
      name: "publishedAt",
      label: "Data de publicação",
      type: "date",
      required: true,
      defaultValue: () => new Date().toISOString(),
      admin: {
        date: { pickerAppearance: "dayAndTime" },
        description:
          "Pré-preenchida com o agora. Uma data futura agenda a publicação.",
      },
    },
    {
      name: "editorialStatus",
      label: "Status editorial",
      type: "select",
      required: true,
      defaultValue: "draft",
      options: [
        { label: "Rascunho", value: "draft" },
        { label: "Em revisão", value: "review" },
        { label: "Aprovada", value: "approved" },
        { label: "Publicada", value: "published" },
      ],
      admin: {
        position: "sidebar",
        description:
          "Repórteres e colunistas enviam para revisão. Só admin/editor-chefe publica.",
      },
    },
    {
      name: "reviewNotes",
      label: "Notas da revisão",
      type: "textarea",
      admin: { position: "sidebar" },
    },
    {
      name: "image",
      label: "Imagem principal",
      type: "upload",
      relationTo: "media",
      required: true,
    },
    {
      name: "body",
      label: "Corpo da matéria",
      type: "richText",
      required: true,
    },
    {
      name: "tags",
      label: "Tags",
      type: "array",
      fields: [
        {
          name: "tag",
          type: "text",
          required: true,
        },
      ],
    },
    {
      name: "meta",
      label: "SEO (opcional)",
      type: "group",
      admin: {
        description:
          "Sobrescreve título, descrição e imagem em buscadores e redes sociais. Em branco, usa o título e a linha fina.",
      },
      fields: [
        { name: "title", label: "Meta título", type: "text" },
        { name: "description", label: "Meta descrição", type: "textarea" },
        {
          name: "image",
          label: "Imagem de compartilhamento (OG)",
          type: "upload",
          relationTo: "media",
        },
      ],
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
          "Fallback legado: usado quando a home editável não definir manchete.",
      },
    },
    {
      name: "maisLida",
      label: "Bloco Mais Lidas",
      type: "checkbox",
      defaultValue: false,
      admin: {
        position: "sidebar",
        description: "Fallback manual quando ainda não há audiência suficiente.",
      },
    },
  ],
};
