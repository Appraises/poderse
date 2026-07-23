import type { CollectionConfig } from "payload";
import { isAdmin } from "@/lib/access";

// Contador de visualizações por matéria, mantido fora do documento versionado
// de Articles para não criar uma nova versão a cada acesso. Alimenta o bloco
// "Mais lidas". Incrementado pela server action registerView (Local API).
export const ArticleViews: CollectionConfig = {
  slug: "article-views",
  labels: { singular: "Audiência", plural: "Audiência" },
  access: {
    create: () => false,
    read: isAdmin,
    update: () => false,
    delete: isAdmin,
  },
  admin: {
    group: "Audiência",
    useAsTitle: "slug",
    defaultColumns: ["slug", "count"],
  },
  fields: [
    {
      name: "slug",
      label: "Slug da matéria",
      type: "text",
      required: true,
      unique: true,
      index: true,
    },
    {
      name: "count",
      label: "Visualizações",
      type: "number",
      required: true,
      defaultValue: 0,
      index: true,
    },
  ],
};
