import type { Access, FieldAccess } from "payload";
import type { User } from "@/payload-types";

// Papeis do painel. Admin gerencia tudo; editor-chefe publica e aprova; editor
// revisa; reporter/colunista produzem conteudo; comercial cuida dos anuncios.

type MaybeUser = User | null | undefined;
export type UserRole = User["role"];

export const roleOf = (user: MaybeUser): UserRole | undefined =>
  user?.role ?? undefined;

export const EDITORIAL_ROLES: UserRole[] = [
  "admin",
  "editor-chefe",
  "editor",
  "reporter",
  "colunista",
];

export const EDITORIAL_MANAGER_ROLES: UserRole[] = [
  "admin",
  "editor-chefe",
  "editor",
];

export const PUBLISHER_ROLES: UserRole[] = ["admin", "editor-chefe"];

export const COMMERCIAL_ROLES: UserRole[] = ["admin", "comercial"];

export const SITE_MANAGER_ROLES: UserRole[] = ["admin", "editor-chefe"];

export const MEDIA_MANAGER_ROLES: UserRole[] = [
  "admin",
  "editor-chefe",
  "editor",
  "comercial",
];

function hasRole(user: MaybeUser, roles: UserRole[]): boolean {
  const role = roleOf(user);
  return Boolean(role && roles.includes(role));
}

export function linkedAuthorID(user: MaybeUser): number | string | undefined {
  const linked = user?.author;
  if (!linked) return undefined;
  return typeof linked === "object" && linked !== null ? linked.id : linked;
}

export const isAuthenticated: Access = ({ req: { user } }) => Boolean(user);

export const isAdmin: Access = ({ req: { user } }) =>
  roleOf(user) === "admin";

export const isEditorialUser: Access = ({ req: { user } }) => {
  return hasRole(user, EDITORIAL_ROLES);
};

export const isEditorialManager: Access = ({ req: { user } }) => {
  return hasRole(user, EDITORIAL_MANAGER_ROLES);
};

export const isPublisher: Access = ({ req: { user } }) => {
  return hasRole(user, PUBLISHER_ROLES);
};

export const isCommercialUser: Access = ({ req: { user } }) => {
  return hasRole(user, COMMERCIAL_ROLES);
};

export const isSiteManager: Access = ({ req: { user } }) => {
  return hasRole(user, SITE_MANAGER_ROLES);
};

export const canCreateMedia: Access = ({ req: { user } }) => {
  return hasRole(user, EDITORIAL_ROLES) || hasRole(user, COMMERCIAL_ROLES);
};

export const canManageMedia: Access = ({ req: { user } }) => {
  return hasRole(user, MEDIA_MANAGER_ROLES);
};

export const isAdminField: FieldAccess = ({ req: { user } }) =>
  roleOf(user) === "admin";

export const isPublisherField: FieldAccess = ({ req: { user } }) => {
  const role = roleOf(user);
  return Boolean(role && PUBLISHER_ROLES.includes(role));
};

export const isAdminOrSelf: Access = ({ req: { user } }) => {
  if (!user) return false;
  if (roleOf(user) === "admin") return true;
  return { id: { equals: user.id } };
};

export const canCreateArticle: Access = ({ req: { user } }) => {
  const role = roleOf(user);
  if (!role || !EDITORIAL_ROLES.includes(role)) return false;
  if (role === "reporter" || role === "colunista") {
    return Boolean(linkedAuthorID(user));
  }
  return true;
};

export const canUpdateArticle: Access = ({ req: { user } }) => {
  const role = roleOf(user);
  if (!role) return false;
  if (role === "admin" || role === "editor-chefe" || role === "editor") {
    return true;
  }
  if (role === "reporter" || role === "colunista") {
    const authorID = linkedAuthorID(user);
    return authorID ? { author: { equals: authorID } } : false;
  }
  return false;
};
