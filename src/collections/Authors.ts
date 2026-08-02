import type { CollectionConfig } from "payload";
import { revalidatePath } from "next/cache";
import { isAdmin, isEditorialManager } from "@/lib/access";
import { formatSlugHook } from "@/lib/slug";

function revalidateSite() {
  try {
    revalidatePath("/", "layout");
  } catch {
    // sem servidor Next ativo — nada a revalidar
  }
}

export const Authors: CollectionConfig = {
  slug: "authors",
  labels: { singular: "Autor", plural: "Autores" },
  access: {
    read: () => true,
    create: isEditorialManager,
    update: isEditorialManager,
    delete: isAdmin,
  },
  admin: {
    group: "Redação",
    useAsTitle: "name",
    defaultColumns: ["name", "role", "isColumnist"],
    // "Autores" x "Usuários" é a confusão mais comum de quem não é técnico:
    // um é a assinatura que o leitor vê, o outro é o login.
    description:
      "A assinatura que aparece no site: nome, foto e biografia. Para dar acesso ao painel, crie também um Usuário em Administração e vincule ao autor.",
  },
  defaultSort: "name",
  hooks: {
    afterChange: [revalidateSite],
    afterDelete: [revalidateSite],
  },
  fields: [
    {
      name: "name",
      label: "Nome",
      type: "text",
      required: true,
    },
    {
      name: "slug",
      label: "Slug (URL)",
      type: "text",
      required: true,
      unique: true,
      index: true,
      hooks: { beforeValidate: [formatSlugHook("name")] },
      admin: { description: "Gerado do nome; edite se quiser." },
    },
    {
      name: "role",
      label: "Cargo / área",
      type: "text",
      required: true,
      admin: {
        description:
          'Ex.: "Repórter de Eleições", "Colunista — Bastidores do poder".',
      },
    },
    {
      name: "bio",
      label: "Biografia",
      type: "textarea",
    },
    {
      name: "meta",
      label: "SEO e redes",
      type: "group",
      fields: [
        {
          name: "title",
          label: "Título para o Google",
          type: "text",
        },
        {
          name: "description",
          label: "Descrição para o Google",
          type: "textarea",
        },
        {
          name: "image",
          label: "Imagem de compartilhamento",
          type: "upload",
          relationTo: "media",
        },
      ],
    },
    {
      name: "photo",
      label: "Foto",
      type: "upload",
      relationTo: "media",
    },
    {
      name: "initials",
      label: "Iniciais (avatar sem foto)",
      type: "text",
      required: true,
      maxLength: 3,
    },
    {
      name: "avatarClass",
      label: "Cor do avatar (sem foto)",
      type: "select",
      defaultValue: "bg-brand",
      options: [
        { label: "Vermelho (marca)", value: "bg-brand" },
        { label: "Preto", value: "bg-neutral-800" },
        { label: "Âmbar", value: "bg-amber-700" },
        { label: "Verde", value: "bg-emerald-800" },
      ],
    },
    {
      name: "email",
      label: "E-mail",
      type: "email",
    },
    {
      name: "isColumnist",
      label: "É colunista",
      type: "checkbox",
      defaultValue: false,
      admin: {
        position: "sidebar",
        description:
          "Aparece no bloco Colunistas da home e ganha página em /colunista/…",
      },
    },
    {
      name: "latestTitle",
      label: "Chamada da coluna (home)",
      type: "text",
      admin: {
        position: "sidebar",
        condition: (data) => Boolean(data?.isColumnist),
        description:
          "Exibida na home enquanto não houver artigo publicado do colunista.",
      },
    },
  ],
};
