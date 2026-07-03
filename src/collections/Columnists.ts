import type { CollectionConfig } from "payload";

export const Columnists: CollectionConfig = {
  slug: "columnists",
  labels: { singular: "Colunista", plural: "Colunistas" },
  access: {
    read: () => true,
  },
  admin: {
    useAsTitle: "name",
    defaultColumns: ["name", "role"],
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
    },
    {
      name: "role",
      label: "Área/especialidade",
      type: "text",
      required: true,
    },
    {
      name: "initials",
      label: "Iniciais (avatar)",
      type: "text",
      required: true,
      maxLength: 3,
    },
    {
      name: "avatarClass",
      label: "Cor do avatar (classe Tailwind)",
      type: "select",
      defaultValue: "bg-brand",
      options: [
        { label: "Vermelho (marca)", value: "bg-brand" },
        { label: "Preto", value: "bg-neutral-800" },
        { label: "Âmbar", value: "bg-amber-700" },
        { label: "Verde", value: "bg-emerald-800" },
      ],
    },
    {
      name: "latestTitle",
      label: "Título da última coluna",
      type: "text",
      required: true,
    },
    {
      name: "latestArticle",
      label: "Matéria da última coluna (opcional)",
      type: "relationship",
      relationTo: "articles",
    },
  ],
};
