import type { CollectionConfig } from "payload";

export const Users: CollectionConfig = {
  slug: "users",
  auth: true,
  labels: { singular: "Usuário", plural: "Usuários" },
  admin: {
    useAsTitle: "email",
  },
  fields: [
    {
      name: "name",
      label: "Nome",
      type: "text",
    },
  ],
};
