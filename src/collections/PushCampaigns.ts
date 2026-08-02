import type { CollectionConfig } from "payload";
import { EDITORIAL_MANAGER_ROLES, adminHasRole, isAdmin, isEditorialManager } from "@/lib/access";
import { NEWSLETTER_SEGMENT_OPTIONS } from "./Subscribers";

export const PushCampaigns: CollectionConfig = {
  slug: "push-campaigns",
  labels: { singular: "Campanha push", plural: "Campanhas push" },
  access: {
    read: isEditorialManager,
    create: isEditorialManager,
    update: isEditorialManager,
    delete: isAdmin,
  },
  admin: {
    group: "Notificações",
    useAsTitle: "title",
    defaultColumns: ["title", "status", "segment", "scheduledAt", "sentAt"],
    hidden: ({ user }) => !adminHasRole(user, EDITORIAL_MANAGER_ROLES),
  },
  timestamps: true,
  fields: [
    {
      name: "title",
      label: "Título",
      type: "text",
      required: true,
    },
    {
      name: "message",
      label: "Mensagem",
      type: "textarea",
      required: true,
      admin: { description: "Texto curto exibido na notificação." },
    },
    {
      name: "article",
      label: "Matéria",
      type: "relationship",
      relationTo: "articles",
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
    { name: "sentAt", label: "Enviada em", type: "date", admin: { readOnly: true } },
    { name: "sentCount", label: "Enviadas", type: "number", defaultValue: 0, admin: { readOnly: true } },
    { name: "failedCount", label: "Falhas", type: "number", defaultValue: 0, admin: { readOnly: true } },
    { name: "removedCount", label: "Removidas", type: "number", defaultValue: 0, admin: { readOnly: true } },
    { name: "lastError", label: "Último erro", type: "textarea", admin: { readOnly: true } },
  ],
};
