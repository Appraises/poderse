import type { CollectionConfig } from "payload";
import { isAdmin, isEditorialUser } from "@/lib/access";
import { NEWSLETTER_SEGMENT_OPTIONS } from "./Subscribers";

export const NewsletterCampaigns: CollectionConfig = {
  slug: "newsletter-campaigns",
  labels: { singular: "Campanha de newsletter", plural: "Campanhas de newsletter" },
  access: {
    read: isEditorialUser,
    create: isEditorialUser,
    update: isEditorialUser,
    delete: isAdmin,
  },
  admin: {
    useAsTitle: "subject",
    defaultColumns: ["subject", "status", "segment", "scheduledAt", "sentAt"],
    group: "Newsletter",
  },
  fields: [
    {
      name: "subject",
      label: "Assunto",
      type: "text",
      required: true,
    },
    {
      name: "preheader",
      label: "Pré-cabeçalho",
      type: "text",
    },
    {
      name: "intro",
      label: "Texto de abertura",
      type: "textarea",
    },
    {
      name: "articles",
      label: "Matérias",
      type: "relationship",
      relationTo: "articles",
      hasMany: true,
      maxRows: 8,
      required: true,
    },
    {
      name: "segment",
      label: "Segmento",
      type: "select",
      required: true,
      defaultValue: "geral",
      options: [...NEWSLETTER_SEGMENT_OPTIONS],
      admin: { position: "sidebar" },
    },
    {
      name: "status",
      label: "Status",
      type: "select",
      required: true,
      defaultValue: "draft",
      options: [
        { label: "Rascunho", value: "draft" },
        { label: "Agendada", value: "scheduled" },
        { label: "Enviada", value: "sent" },
      ],
      admin: { position: "sidebar" },
    },
    {
      name: "scheduledAt",
      label: "Enviar a partir de",
      type: "date",
      admin: {
        position: "sidebar",
        date: { pickerAppearance: "dayAndTime" },
      },
    },
    {
      name: "sentAt",
      label: "Enviada em",
      type: "date",
      admin: { position: "sidebar", readOnly: true },
    },
  ],
};
