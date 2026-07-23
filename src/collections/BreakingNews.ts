import type { CollectionConfig } from "payload";
import { revalidatePath } from "next/cache";
import { isAdmin, isEditorialUser } from "@/lib/access";

function revalidateSite() {
  try {
    revalidatePath("/", "layout");
  } catch {
    // Outside a running Next server, e.g. seed.
  }
}

export const BreakingNews: CollectionConfig = {
  slug: "breaking-news",
  labels: { singular: "Última hora", plural: "Última hora" },
  access: {
    read: () => true,
    create: isEditorialUser,
    update: isEditorialUser,
    delete: isAdmin,
  },
  admin: {
    useAsTitle: "title",
    defaultColumns: ["title", "active", "priority", "startsAt", "endsAt"],
    group: "Redação",
  },
  defaultSort: "-priority",
  hooks: {
    afterChange: [revalidateSite],
    afterDelete: [revalidateSite],
  },
  fields: [
    {
      name: "title",
      label: "Chamada",
      type: "text",
      required: true,
    },
    {
      name: "article",
      label: "Matéria relacionada",
      type: "relationship",
      relationTo: "articles",
    },
    {
      name: "url",
      label: "Link externo ou interno",
      type: "text",
      admin: {
        description:
          "Usado quando não houver matéria relacionada. Ex.: /editoria/eleicoes",
      },
    },
    {
      name: "active",
      label: "Ativa",
      type: "checkbox",
      defaultValue: true,
      admin: { position: "sidebar" },
    },
    {
      name: "priority",
      label: "Prioridade",
      type: "number",
      defaultValue: 0,
      admin: { position: "sidebar" },
    },
    {
      name: "startsAt",
      label: "Exibir a partir de",
      type: "date",
      admin: {
        position: "sidebar",
        date: { pickerAppearance: "dayAndTime" },
      },
    },
    {
      name: "endsAt",
      label: "Exibir até",
      type: "date",
      admin: {
        position: "sidebar",
        date: { pickerAppearance: "dayAndTime" },
      },
    },
  ],
};
