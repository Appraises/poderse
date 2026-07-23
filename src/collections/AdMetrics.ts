import type { CollectionConfig } from "payload";
import { isAdmin, isCommercialUser } from "@/lib/access";
import { AD_SLOT_OPTIONS } from "./AdCampaigns";

export const AdMetrics: CollectionConfig = {
  slug: "ad-metrics",
  labels: { singular: "Métrica de anúncio", plural: "Métricas de anúncios" },
  access: {
    create: () => false,
    read: isCommercialUser,
    update: () => false,
    delete: isAdmin,
  },
  admin: {
    useAsTitle: "key",
    defaultColumns: ["campaign", "slot", "date", "impressions", "clicks"],
    group: "Comercial",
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
      relationTo: "ad-campaigns",
      required: true,
    },
    {
      name: "slot",
      label: "Posição",
      type: "select",
      required: true,
      options: [...AD_SLOT_OPTIONS],
    },
    {
      name: "date",
      label: "Data",
      type: "text",
      required: true,
      index: true,
      admin: { readOnly: true },
    },
    {
      name: "impressions",
      label: "Impressões",
      type: "number",
      required: true,
      defaultValue: 0,
      admin: { readOnly: true },
    },
    {
      name: "clicks",
      label: "Cliques",
      type: "number",
      required: true,
      defaultValue: 0,
      admin: { readOnly: true },
    },
  ],
};
