import type { CollectionConfig } from "payload";
import {
  EDITORIAL_MANAGER_ROLES,
  adminHasRole,
  isAdmin,
  isEditorialManager,
} from "@/lib/access";
import { NEWSLETTER_SEGMENT_OPTIONS } from "./Subscribers";

export const NewsletterCampaigns: CollectionConfig = {
  slug: "newsletter-campaigns",
  labels: { singular: "Campanha de newsletter", plural: "Campanhas de newsletter" },
  access: {
    read: isEditorialManager,
    create: isEditorialManager,
    update: isEditorialManager,
    delete: isAdmin,
  },
  admin: {
    useAsTitle: "subject",
    defaultColumns: ["subject", "status", "segment", "scheduledAt", "sentAt"],
    group: "Newsletter",
    // Newsletter é trabalho de quem edita, não de quem escreve: some do menu
    // para repórter e colunista, que não têm o que fazer aqui.
    hidden: ({ user }) => !adminHasRole(user, EDITORIAL_MANAGER_ROLES),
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
        { label: "Enviando", value: "sending" },
        { label: "Enviada", value: "sent" },
        { label: "Falhou", value: "failed" },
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
    {
      name: "sentCount",
      label: "Enviados",
      type: "number",
      defaultValue: 0,
      admin: { readOnly: true },
    },
    {
      name: "failedCount",
      label: "Falhas",
      type: "number",
      defaultValue: 0,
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
      name: "clickCount",
      label: "Cliques",
      type: "number",
      defaultValue: 0,
      admin: { readOnly: true },
    },
    {
      name: "lastError",
      label: "Último erro",
      type: "textarea",
      admin: { readOnly: true },
    },
  ],
};
