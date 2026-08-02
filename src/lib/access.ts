import type { Access, FieldAccess, Where } from "payload";
import type { User } from "@/payload-types";

// Papeis do painel. Admin gerencia tudo; editor-chefe publica e aprova; editor
// revisa; reporter/colunista produzem conteudo; comercial cuida dos anuncios.

type MaybeUser = User | null | undefined;
export type UserRole = User["role"];

/**
 * Forma mínima para checagem de papel. Aceita tanto o `User` completo quanto o
 * `ClientUser` que o painel entrega aos callbacks de `admin.hidden`.
 */
type RoleBearer = { role?: UserRole | null } | null | undefined;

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

export function hasRole(user: RoleBearer, roles: UserRole[]): boolean {
  const role = user?.role ?? undefined;
  return Boolean(role && roles.includes(role));
}

/**
 * Versão para os callbacks de `admin.hidden`, onde o painel entrega um usuário
 * de tipo solto (`ClientUser`, com index signature). Serve só para decidir o
 * que aparece no menu — a segurança de verdade continua nas regras de acesso.
 */
export function adminHasRole(user: unknown, roles: UserRole[]): boolean {
  const role = (user as { role?: unknown } | null | undefined)?.role;
  return typeof role === "string" && (roles as string[]).includes(role);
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

/**
 * Leitura de matérias.
 *
 * A API REST/GraphQL do Payload é pública e NÃO passa pelas páginas do site,
 * então o filtro de publicação precisa viver aqui. Sem isso, qualquer pessoa
 * lê rascunho e matéria agendada via /api/articles?draft=true — furo de
 * embargo, que num veículo de imprensa é falha grave.
 *
 * A redação continua enxergando tudo para poder trabalhar.
 */
export const canReadArticle: Access = ({ req: { user } }) => {
  if (hasRole(user, EDITORIAL_ROLES)) return true;
  const where: Where = {
    and: [
      { _status: { equals: "published" } },
      { publishedAt: { less_than_equal: new Date().toISOString() } },
    ],
  };
  return where;
};

/** Leitura de "Última hora": só o que está ativo e dentro da janela. */
export const canReadBreakingNews: Access = ({ req: { user } }) => {
  if (hasRole(user, EDITORIAL_ROLES)) return true;
  const now = new Date().toISOString();
  const where: Where = {
    and: [
      { active: { equals: true } },
      {
        or: [
          { startsAt: { exists: false } },
          { startsAt: { less_than_equal: now } },
        ],
      },
      {
        or: [
          { endsAt: { exists: false } },
          { endsAt: { greater_than_equal: now } },
        ],
      },
    ],
  };
  return where;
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

export const canReadEditorialNotification: Access = ({ req: { user } }) => {
  if (!user) return false;
  if (hasRole(user, EDITORIAL_MANAGER_ROLES)) return true;
  return { recipient: { equals: user.id } };
};

export const canUpdateEditorialNotification: Access = ({ req: { user } }) => {
  if (!user) return false;
  if (hasRole(user, EDITORIAL_MANAGER_ROLES)) return true;
  return { recipient: { equals: user.id } };
};

export const canReadEditorialEvent: Access = ({ req: { user } }) => {
  if (!user) return false;
  if (hasRole(user, EDITORIAL_MANAGER_ROLES)) return true;
  const role = roleOf(user);
  if (role === "reporter" || role === "colunista") {
    const authorID = linkedAuthorID(user);
    return authorID ? { articleAuthor: { equals: authorID } } : false;
  }
  return false;
};
