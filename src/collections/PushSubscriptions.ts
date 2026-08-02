import type { CollectionConfig } from "payload";
import { isAdmin } from "@/lib/access";
import { NEWSLETTER_SEGMENT_OPTIONS } from "./Subscribers";

// Inscrições de notificação push (Web Push API).
//
// Criadas apenas pela server action do site (Local API, que ignora o access),
// nunca pela API pública — o endpoint gravaria lixo de terceiros.
export const PushSubscriptions: CollectionConfig = {
  slug: "push-subscriptions",
  labels: { singular: "Inscrição push", plural: "Inscrições push" },
  access: {
    create: () => false,
    read: isAdmin,
    update: () => false,
    delete: isAdmin,
  },
  admin: {
    group: "Notificações",
    useAsTitle: "endpoint",
    defaultColumns: ["endpoint", "active", "lastSentAt", "createdAt"],
  },
  timestamps: true,
  fields: [
    {
      name: "endpoint",
      label: "Endpoint",
      type: "text",
      required: true,
      unique: true,
      index: true,
      admin: {
        description: "URL do serviço de push do navegador. Identifica o aparelho.",
      },
    },
    {
      name: "p256dh",
      label: "Chave pública do cliente",
      type: "text",
      required: true,
      admin: { hidden: true },
    },
    {
      name: "auth",
      label: "Segredo de autenticação",
      type: "text",
      required: true,
      admin: { hidden: true },
    },
    {
      name: "active",
      label: "Ativa",
      type: "checkbox",
      defaultValue: true,
      index: true,
      admin: {
        description:
          "Desativada automaticamente quando o navegador informa que a inscrição expirou.",
      },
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
      name: "userAgent",
      label: "Navegador",
      type: "text",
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
