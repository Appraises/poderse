import type { CollectionConfig } from "payload";

export const Categories: CollectionConfig = {
  slug: "categories",
  labels: { singular: "Editoria", plural: "Editorias" },
  access: {
    read: () => true,
  },
  admin: {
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
    },
    {
      name: "description",
      label: "Descrição (SEO e cabeçalho da editoria)",
      type: "textarea",
    },
    {
      name: "order",
      label: "Ordem no menu",
      type: "number",
      defaultValue: 0,
    },
  ],
};
