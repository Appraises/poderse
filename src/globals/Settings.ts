import type { GlobalConfig } from "payload";
import { revalidatePath } from "next/cache";
import { adminHasRole, isSiteManager, SITE_MANAGER_ROLES } from "@/lib/access";

function revalidateSite() {
  try {
    revalidatePath("/", "layout");
  } catch {
    // sem servidor Next ativo — nada a revalidar
  }
}

// Configurações editáveis do site (antes chumbadas no código): redes sociais,
// contato e textos institucionais. Um único registro (Global).
export const Settings: GlobalConfig = {
  slug: "settings",
  label: "Configurações do site",
  access: {
    read: () => true,
    update: isSiteManager,
  },
  admin: {
    group: "Home e site",
    // A leitura é pública (o site consome), mas só quem pode salvar deve ver o
    // item no menu — caso contrário vira um beco sem saída para o repórter.
    hidden: ({ user }) => !adminHasRole(user, SITE_MANAGER_ROLES),
  },
  hooks: {
    afterChange: [revalidateSite],
  },
  fields: [
    {
      name: "tagline",
      label: "Slogan (cabeçalho)",
      type: "text",
      defaultValue: "A política de Sergipe, sem rodeios.",
    },
    {
      name: "footerDescription",
      label: "Descrição no rodapé",
      type: "textarea",
      defaultValue:
        "Portal de notícias dedicado à política do estado de Sergipe: governo, Assembleia, prefeituras, eleições e justiça.",
    },
    {
      type: "collapsible",
      label: "Redes sociais",
      fields: [
        { name: "whatsapp", label: "WhatsApp (URL)", type: "text" },
        { name: "instagram", label: "Instagram (URL)", type: "text" },
        { name: "x", label: "X / Twitter (URL)", type: "text" },
        { name: "youtube", label: "YouTube (URL)", type: "text" },
      ],
    },
    {
      type: "collapsible",
      label: "Contato",
      fields: [
        {
          name: "redacaoEmail",
          label: "E-mail da redação",
          type: "email",
          defaultValue: "redacao@poderse.com.br",
        },
        {
          name: "comercialEmail",
          label: "E-mail comercial",
          type: "email",
          defaultValue: "comercial@poderse.com.br",
        },
        {
          name: "address",
          label: "Localidade",
          type: "text",
          defaultValue: "Aracaju — Sergipe",
        },
      ],
    },
  ],
};
