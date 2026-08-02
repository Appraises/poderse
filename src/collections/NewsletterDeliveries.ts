import type { CollectionConfig } from "payload";
import {
  EDITORIAL_MANAGER_ROLES,
  adminHasRole,
  isAdmin,
  isEditorialManager,
} from "@/lib/access";

export const NewsletterDeliveries: CollectionConfig = {
  slug: "newsletter-deliveries",
  labels: { singular: "Entrega de newsletter", plural: "Entregas de newsletter" },
  access: {
    create: () => false,
    read: isEditorialManager,
    update: () => false,
    delete: isAdmin,
  },
  admin: {
    useAsTitle: "key",
    defaultColumns: ["campaign", "subscriber", "status", "sentAt"],
    group: "Newsletter",
    hidden: ({ user }) => !adminHasRole(user, EDITORIAL_MANAGER_ROLES),
  },
  fields: [
    {
      name: "key",
      label: "Chave",
      type: "text",
      required: true,
      unique: true,
      index: true,
      admin: { readOnly: true },
    },
    {
      name: "campaign",
      label: "Campanha",
      type: "relationship",
      relationTo: "newsletter-campaigns",
      required: true,
    },
    {
      name: "subscriber",
      label: "Assinante",
      type: "relationship",
      relationTo: "subscribers",
      required: true,
    },
    {
      name: "status",
      label: "Status",
      type: "select",
      required: true,
      defaultValue: "sent",
      options: [
        { label: "Enviada", value: "sent" },
        { label: "Falhou", value: "failed" },
      ],
    },
    {
      name: "sentAt",
      label: "Enviada em",
      type: "date",
    },
    {
      name: "openedAt",
      label: "Primeira abertura",
      type: "date",
      admin: { readOnly: true },
    },
    {
      name: "openCount",
      label: "Aberturas",
      type: "number",
      defaultValue: 0,
      admin: { readOnly: true },
    },
    {
      name: "clickedAt",
      label: "Primeiro clique",
      type: "date",
      admin: { readOnly: true },
    },
    {
      name: "clickCount",
      label: "Cliques",
      type: "number",
      defaultValue: 0,
      admin: { readOnly: true },
    },
    {
      name: "error",
      label: "Erro",
      type: "textarea",
    },
  ],
};
