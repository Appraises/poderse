import type { CollectionConfig } from "payload";
import {
  canReadEditorialNotification,
  canUpdateEditorialNotification,
  isAdmin,
} from "@/lib/access";

export const EditorialNotifications: CollectionConfig = {
  slug: "editorial-notifications",
  labels: { singular: "Notificação editorial", plural: "Notificações editoriais" },
  access: {
    create: () => false,
    read: canReadEditorialNotification,
    update: canUpdateEditorialNotification,
    delete: isAdmin,
  },
  admin: {
    group: "Redação",
    useAsTitle: "title",
    defaultColumns: ["title", "recipient", "article", "readAt", "createdAt"],
  },
  timestamps: true,
  fields: [
    {
      name: "title",
      label: "Título",
      type: "text",
      required: true,
      admin: { readOnly: true },
    },
    {
      name: "message",
      label: "Mensagem",
      type: "textarea",
      required: true,
      admin: { readOnly: true },
    },
    {
      name: "kind",
      label: "Tipo",
      type: "select",
      required: true,
      options: [
        { label: "Enviada para revisão", value: "submitted-review" },
        { label: "Comentário de revisão", value: "review-comment" },
        { label: "Aprovada", value: "approved" },
        { label: "Publicada", value: "published" },
      ],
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
      name: "recipient",
      label: "Destinatário",
      type: "relationship",
      relationTo: "users",
      required: true,
      index: true,
      admin: { readOnly: true },
    },
    {
      name: "actionHref",
      label: "Link de ação",
      type: "text",
      admin: { readOnly: true },
    },
    {
      name: "readAt",
      label: "Lida em",
      type: "date",
    },
  ],
};
