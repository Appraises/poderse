import type { CollectionConfig } from "payload";
import { passwordResetEmail } from "@/lib/email/templates";
import { isAdmin, isAdminField, isAdminOrSelf } from "@/lib/access";
import { absoluteUrl } from "@/lib/site";

export const Users: CollectionConfig = {
  slug: "users",
  auth: {
    forgotPassword: {
      generateEmailSubject: () => passwordResetEmail({ resetUrl: "" }).subject,
      generateEmailHTML: (args) => {
        const { req, token, user } = args ?? {};
        const adminRoute = req?.payload.config.routes.admin ?? "/admin";
        const resetRoute = req?.payload.config.admin.routes.reset ?? "/reset";
        const resetUrl = absoluteUrl(`${adminRoute}${resetRoute}/${token ?? ""}`);

        return passwordResetEmail({ resetUrl, user }).html;
      },
    },
  },
  labels: { singular: "Usuário", plural: "Usuários" },
  admin: {
    group: "Administração",
    useAsTitle: "email",
    defaultColumns: ["name", "email", "role"],
    description:
      "Quem entra no painel (e-mail e senha). Para que a pessoa assine matérias, vincule-a a um Autor no campo “Perfil de autor”.",
  },
  access: {
    create: isAdmin,
    read: isAdminOrSelf,
    update: isAdminOrSelf,
    delete: isAdmin,
    admin: ({ req: { user } }) => Boolean(user),
  },
  fields: [
    {
      name: "name",
      label: "Nome",
      type: "text",
    },
    {
      name: "author",
      label: "Perfil de autor",
      type: "relationship",
      relationTo: "authors",
      access: {
        create: isAdminField,
        update: isAdminField,
      },
      admin: {
        description:
          "Vincula este login ao perfil de autor/colunista. Matérias novas já vêm assinadas por esse perfil.",
      },
    },
    {
      name: "role",
      label: "Papel",
      type: "select",
      required: true,
      defaultValue: "editor",
      options: [
        { label: "Administrador", value: "admin" },
        { label: "Editor-chefe", value: "editor-chefe" },
        { label: "Editor", value: "editor" },
        { label: "Repórter", value: "reporter" },
        { label: "Colunista", value: "colunista" },
        { label: "Comercial", value: "comercial" },
      ],
      access: {
        create: isAdminField,
        update: isAdminField,
      },
      admin: {
        description:
          "Administrador gerencia tudo; editor-chefe publica; editor revisa; repórter/colunista produzem; comercial gerencia anúncios.",
      },
    },
  ],
};
