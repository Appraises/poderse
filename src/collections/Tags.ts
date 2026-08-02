import type { CollectionConfig } from "payload";
import { isAdmin, isEditorialManager } from "@/lib/access";
import { formatSlugHook } from "@/lib/slug";

export const Tags: CollectionConfig = {
  slug: "tags",
  labels: { singular: "Tag", plural: "Tags" },
  access: {
    read: () => true,
    create: isEditorialManager,
    update: isEditorialManager,
    delete: isAdmin,
  },
  admin: {
    group: "Redação",
    useAsTitle: "name",
    defaultColumns: ["name", "slug", "description", "updatedAt"],
    description:
      "Tags canônicas usadas para organizar arquivo, SEO e páginas de descoberta.",
  },
  fields: [
    {
      name: "name",
      label: "Nome",
      type: "text",
      required: true,
    },
    {
      name: "slug",
      label: "Slug",
      type: "text",
      required: true,
      unique: true,
      index: true,
      hooks: { beforeValidate: [formatSlugHook("name")] },
    },
    {
      name: "description",
      label: "Descrição",
      type: "textarea",
    },
    {
      name: "meta",
      label: "SEO e redes",
      type: "group",
      fields: [
        { name: "title", label: "Título SEO", type: "text" },
        { name: "description", label: "Descrição SEO", type: "textarea" },
        {
          name: "image",
          label: "Imagem social",
          type: "upload",
          relationTo: "media",
        },
      ],
    },
  ],
};
