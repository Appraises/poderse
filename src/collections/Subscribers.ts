import type { CollectionConfig } from "payload";
import { isAdmin } from "@/lib/access";

export const NEWSLETTER_SEGMENT_OPTIONS = [
  { label: "Geral", value: "geral" },
  { label: "Eleições", value: "eleicoes" },
  { label: "Economia", value: "economia" },
  { label: "Bastidores", value: "bastidores" },
] as const;

export const Subscribers: CollectionConfig = {
  slug: "subscribers",
  labels: { singular: "Assinante", plural: "Assinantes" },
  access: {
    create: () => false,
    read: isAdmin,
    update: isAdmin,
    delete: isAdmin,
  },
  admin: {
    useAsTitle: "email",
    defaultColumns: ["email", "status", "segments", "confirmedAt", "createdAt"],
    group: "Newsletter",
  },
  timestamps: true,
  fields: [
    {
      name: "email",
      label: "E-mail",
      type: "email",
      required: true,
      unique: true,
      index: true,
    },
    {
      name: "status",
      label: "Situação",
      type: "select",
      defaultValue: "pending",
      options: [
        { label: "Pendente", value: "pending" },
        { label: "Ativo", value: "active" },
        { label: "Cancelado", value: "unsubscribed" },
      ],
    },
    {
      name: "segments",
      label: "Segmentos",
      type: "select",
      hasMany: true,
      defaultValue: ["geral"],
      options: [...NEWSLETTER_SEGMENT_OPTIONS],
    },
    {
      name: "source",
      label: "Origem",
      type: "text",
      admin: {
        description: "De onde veio o cadastro (ex.: rodapé, editoria).",
      },
    },
    {
      name: "confirmToken",
      label: "Token de confirmação",
      type: "text",
      index: true,
      admin: { hidden: true },
    },
    {
      name: "unsubscribeToken",
      label: "Token de descadastro",
      type: "text",
      index: true,
      admin: { hidden: true },
    },
    {
      name: "confirmedAt",
      label: "Confirmado em",
      type: "date",
      admin: { readOnly: true },
    },
    {
      name: "unsubscribedAt",
      label: "Cancelado em",
      type: "date",
      admin: { readOnly: true },
    },
    {
      name: "lastSentAt",
      label: "Último envio",
      type: "date",
      admin: { readOnly: true },
    },
  ],
};
