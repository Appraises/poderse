import type { CollectionConfig } from "payload";
import { revalidatePath } from "next/cache";

// Revalida o site inteiro (layout raiz) ao publicar/alterar/remover matérias.
// try/catch: fora do servidor Next (ex.: seed via `payload run`) não há cache.
function revalidateSite() {
  try {
    revalidatePath("/", "layout");
  } catch {
    // sem servidor Next ativo — nada a revalidar
  }
}

export const Articles: CollectionConfig = {
  slug: "articles",
  labels: { singular: "Matéria", plural: "Matérias" },
  access: {
    read: () => true,
  },
  admin: {
    useAsTitle: "title",
    defaultColumns: ["title", "category", "author", "publishedAt"],
  },
  defaultSort: "-publishedAt",
  hooks: {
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
      type: "text",
      required: true,
    },
    {
      name: "publishedAt",
      label: "Data de publicação",
      type: "date",
      required: true,
      admin: {
        date: { pickerAppearance: "dayAndTime" },
      },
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
      name: "manchete",
      label: "Manchete da home",
      type: "checkbox",
      defaultValue: false,
      admin: {
        position: "sidebar",
        description:
          "Fixa esta matéria como manchete principal. Sem manchete fixada, vale a mais recente.",
      },
    },
    {
      name: "maisLida",
      label: "Bloco Mais Lidas",
      type: "checkbox",
      defaultValue: false,
      admin: {
        position: "sidebar",
        description: "Inclui a matéria no bloco Mais Lidas da home.",
      },
    },
  ],
};
