import type { CollectionConfig } from "payload";
import { isAdmin, isEditorialUser } from "@/lib/access";

export const NewsletterDeliveries: CollectionConfig = {
  slug: "newsletter-deliveries",
  labels: { singular: "Entrega de newsletter", plural: "Entregas de newsletter" },
  access: {
    create: () => false,
    read: isEditorialUser,
    update: () => false,
    delete: isAdmin,
  },
  admin: {
    useAsTitle: "key",
    defaultColumns: ["campaign", "subscriber", "status", "sentAt"],
    group: "Newsletter",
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
      name: "error",
      label: "Erro",
      type: "textarea",
    },
  ],
};
