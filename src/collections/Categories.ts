import type { CollectionConfig } from "payload";
import { isAdmin, isEditorialManager } from "@/lib/access";
import { formatSlugHook } from "@/lib/slug";

export const Categories: CollectionConfig = {
  slug: "categories",
  labels: { singular: "Editoria", plural: "Editorias" },
  access: {
    read: () => true,
    create: isEditorialManager,
    update: isEditorialManager,
    delete: isAdmin,
  },
  admin: {
    group: "Redação",
    useAsTitle: "name",
    defaultColumns: ["name", "slug", "order"],
  },
  defaultSort: "order",
  fields: [
    {
      name: "name",
      label: "Nome",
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
      hooks: { beforeValidate: [formatSlugHook("name")] },
      admin: { description: "Gerado do nome; edite se quiser." },
    },
    {
      name: "description",
      label: "Descrição (SEO e cabeçalho da editoria)",
      type: "textarea",
    },
    {
      name: "meta",
      label: "SEO e redes",
      type: "group",
      fields: [
        {
          name: "title",
          label: "Título para o Google",
          type: "text",
        },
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
        },
      ],
    },
    {
      name: "order",
      label: "Ordem no menu",
      type: "number",
      defaultValue: 0,
    },
  ],
};
