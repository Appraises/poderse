import type { CollectionConfig } from "payload";
import {
  EDITORIAL_MANAGER_ROLES,
  adminHasRole,
  canReadEditorialEvent,
  isAdmin,
} from "@/lib/access";
import { EDITORIAL_STATUS_OPTIONS } from "@/lib/editorialWorkflow";

export const EditorialEvents: CollectionConfig = {
  slug: "editorial-events",
  labels: { singular: "Evento editorial", plural: "Histórico editorial" },
  access: {
    create: () => false,
    read: canReadEditorialEvent,
    update: () => false,
    delete: isAdmin,
  },
  admin: {
    group: "Redação",
    useAsTitle: "title",
    defaultColumns: ["article", "action", "actor", "createdAt"],
    hidden: ({ user }) => !adminHasRole(user, EDITORIAL_MANAGER_ROLES),
  },
  timestamps: true,
  fields: [
    {
      name: "title",
      label: "Resumo",
      type: "text",
      required: true,
      admin: { readOnly: true },
    },
    {
      name: "article",
      label: "Matéria",
      type: "relationship",
      relationTo: "articles",
      required: true,
      index: true,
      admin: { readOnly: true },
    },
    {
      name: "articleAuthor",
      label: "Autor da matéria",
      type: "relationship",
      relationTo: "authors",
      index: true,
      admin: { readOnly: true },
    },
    {
      name: "actor",
      label: "Quem alterou",
      type: "relationship",
      relationTo: "users",
      admin: { readOnly: true },
    },
    {
      name: "action",
      label: "Ação",
      type: "select",
      required: true,
      options: [
        { label: "Criou matéria", value: "created" },
        { label: "Mudou status", value: "status-change" },
        { label: "Comentou revisão", value: "review-note" },
      ],
      admin: { readOnly: true },
    },
    {
      name: "previousStatus",
      label: "Status anterior",
      type: "select",
      options: [...EDITORIAL_STATUS_OPTIONS],
      admin: { readOnly: true },
    },
    {
      name: "nextStatus",
      label: "Novo status",
      type: "select",
      options: [...EDITORIAL_STATUS_OPTIONS],
      admin: { readOnly: true },
    },
    {
      name: "comment",
      label: "Comentário",
      type: "textarea",
      admin: { readOnly: true },
    },
  ],
};
