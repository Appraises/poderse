import type { CollectionConfig } from "payload";
import { revalidatePath } from "next/cache";
import { isAdmin, isCommercialUser } from "@/lib/access";

function revalidateSite() {
  try {
    revalidatePath("/", "layout");
  } catch {
    // Outside a running Next server, e.g. seed.
  }
}

export const AD_SLOT_OPTIONS = [
  { label: "Home - leaderboard", value: "home-leaderboard" },
  { label: "Home - retângulo lateral", value: "home-sidebar-rectangle" },
  { label: "Matéria - leaderboard", value: "article-leaderboard" },
  { label: "Editoria - retângulo lateral", value: "category-sidebar-rectangle" },
  { label: "Busca/arquivo - leaderboard", value: "listing-leaderboard" },
] as const;

export const AdCampaigns: CollectionConfig = {
  slug: "ad-campaigns",
  labels: { singular: "Campanha", plural: "Campanhas" },
  access: {
    read: isCommercialUser,
    create: isCommercialUser,
    update: isCommercialUser,
    delete: isAdmin,
  },
  admin: {
    useAsTitle: "title",
    defaultColumns: ["title", "advertiser", "slot", "status", "startsAt", "endsAt"],
    group: "Comercial",
  },
  defaultSort: "-priority",
  hooks: {
    afterChange: [revalidateSite],
    afterDelete: [revalidateSite],
  },
  fields: [
    {
      name: "title",
      label: "Nome da campanha",
      type: "text",
      required: true,
    },
    {
      name: "advertiser",
      label: "Anunciante",
      type: "text",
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
      name: "status",
      label: "Status",
      type: "select",
      required: true,
      defaultValue: "draft",
      options: [
        { label: "Rascunho", value: "draft" },
        { label: "Ativa", value: "active" },
        { label: "Pausada", value: "paused" },
        { label: "Encerrada", value: "ended" },
      ],
      admin: { position: "sidebar" },
    },
    {
      name: "provider",
      label: "Renderização",
      type: "select",
      defaultValue: "internal",
      options: [
        { label: "Banner interno", value: "internal" },
        { label: "Reservado para Google Ads", value: "google" },
      ],
      admin: {
        position: "sidebar",
        description:
          "Google Ads fica preparado para integração futura; hoje o site renderiza banners internos.",
      },
    },
    {
      name: "priority",
      label: "Prioridade",
      type: "number",
      defaultValue: 0,
      admin: { position: "sidebar" },
    },
    {
      name: "startsAt",
      label: "Início",
      type: "date",
      admin: {
        position: "sidebar",
        date: { pickerAppearance: "dayAndTime" },
      },
    },
    {
      name: "endsAt",
      label: "Fim",
      type: "date",
      admin: {
        position: "sidebar",
        date: { pickerAppearance: "dayAndTime" },
      },
    },
    {
      name: "image",
      label: "Banner desktop",
      type: "upload",
      relationTo: "media",
    },
    {
      name: "mobileImage",
      label: "Banner mobile",
      type: "upload",
      relationTo: "media",
    },
    {
      name: "targetUrl",
      label: "URL de destino",
      type: "text",
    },
    {
      name: "googleAdUnit",
      label: "Ad unit do Google Ads",
      type: "text",
      admin: {
        condition: (data) => data?.provider === "google",
      },
    },
    {
      name: "notes",
      label: "Observações internas",
      type: "textarea",
      admin: { position: "sidebar" },
    },
  ],
};
