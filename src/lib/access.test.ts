import { describe, expect, it } from "vitest";
import type { Access } from "payload";
import type { User } from "@/payload-types";
import {
  canCreateArticle,
  canReadArticle,
  canReadBreakingNews,
  canCreateMedia,
  canManageMedia,
  canReadEditorialEvent,
  canReadEditorialNotification,
  canUpdateEditorialNotification,
  canUpdateArticle,
  isAdmin,
  isAdminOrSelf,
  isAuthenticated,
  isCommercialUser,
  isEditorialManager,
  isEditorialUser,
  isPublisher,
  isSiteManager,
  linkedAuthorID,
  roleOf,
} from "./access";

// Regras de acesso são a fronteira de segurança do painel: um erro aqui deixa
// um colunista publicar sem revisão ou editar matéria alheia. Por isso cada
// papel é verificado explicitamente, inclusive os casos negativos.

type Role = User["role"];

function user(role: Role, extra: Partial<User> = {}): User {
  return {
    id: 1,
    email: `${role}@poderse.com.br`,
    role,
    updatedAt: "2026-01-01T00:00:00.000Z",
    createdAt: "2026-01-01T00:00:00.000Z",
    ...extra,
  } as User;
}

/** Executa uma regra de acesso com o usuário informado. */
function run(rule: Access, current: User | null) {
  return rule({ req: { user: current } } as Parameters<Access>[0]);
}

const ALL_ROLES: Role[] = [
  "admin",
  "editor-chefe",
  "editor",
  "reporter",
  "colunista",
  "comercial",
];

describe("roleOf / linkedAuthorID", () => {
  it("lê o papel do usuário", () => {
    expect(roleOf(user("editor"))).toBe("editor");
    expect(roleOf(null)).toBeUndefined();
  });

  it("aceita autor como id ou como objeto populado", () => {
    expect(linkedAuthorID(user("colunista", { author: 7 }))).toBe(7);
    expect(
      linkedAuthorID(user("colunista", { author: { id: 9 } as User["author"] }))
    ).toBe(9);
  });

  it("retorna indefinido quando não há autor vinculado", () => {
    expect(linkedAuthorID(user("reporter"))).toBeUndefined();
    expect(linkedAuthorID(null)).toBeUndefined();
  });
});

describe("isAuthenticated", () => {
  it("aceita qualquer usuário logado e recusa anônimo", () => {
    for (const role of ALL_ROLES) {
      expect(run(isAuthenticated, user(role))).toBe(true);
    }
    expect(run(isAuthenticated, null)).toBe(false);
  });
});

describe("isAdmin", () => {
  it("só o administrador passa", () => {
    expect(run(isAdmin, user("admin"))).toBe(true);
    for (const role of ALL_ROLES.filter((r) => r !== "admin")) {
      expect(run(isAdmin, user(role))).toBe(false);
    }
    expect(run(isAdmin, null)).toBe(false);
  });
});

describe("isPublisher", () => {
  it("apenas admin e editor-chefe publicam", () => {
    expect(run(isPublisher, user("admin"))).toBe(true);
    expect(run(isPublisher, user("editor-chefe"))).toBe(true);
  });

  it("editor, repórter, colunista e comercial não publicam", () => {
    for (const role of ["editor", "reporter", "colunista", "comercial"] as Role[]) {
      expect(run(isPublisher, user(role))).toBe(false);
    }
    expect(run(isPublisher, null)).toBe(false);
  });
});

describe("isEditorialUser / isEditorialManager", () => {
  it("comercial fica fora da redação", () => {
    expect(run(isEditorialUser, user("comercial"))).toBe(false);
    expect(run(isEditorialUser, user("reporter"))).toBe(true);
    expect(run(isEditorialUser, user("colunista"))).toBe(true);
  });

  it("repórter e colunista não são gestores editoriais", () => {
    expect(run(isEditorialManager, user("editor"))).toBe(true);
    expect(run(isEditorialManager, user("reporter"))).toBe(false);
    expect(run(isEditorialManager, user("colunista"))).toBe(false);
  });
});

describe("isCommercialUser / isSiteManager", () => {
  it("só admin e comercial cuidam de publicidade", () => {
    expect(run(isCommercialUser, user("comercial"))).toBe(true);
    expect(run(isCommercialUser, user("admin"))).toBe(true);
    expect(run(isCommercialUser, user("editor"))).toBe(false);
  });

  it("configurações do site ficam com admin e editor-chefe", () => {
    expect(run(isSiteManager, user("editor-chefe"))).toBe(true);
    expect(run(isSiteManager, user("editor"))).toBe(false);
    expect(run(isSiteManager, user("comercial"))).toBe(false);
  });
});

describe("mídia", () => {
  it("redação e comercial enviam mídia", () => {
    for (const role of ALL_ROLES) {
      expect(run(canCreateMedia, user(role))).toBe(true);
    }
    expect(run(canCreateMedia, null)).toBe(false);
  });

  it("repórter e colunista não gerenciam a mídia alheia", () => {
    expect(run(canManageMedia, user("reporter"))).toBe(false);
    expect(run(canManageMedia, user("colunista"))).toBe(false);
    expect(run(canManageMedia, user("editor"))).toBe(true);
    expect(run(canManageMedia, user("comercial"))).toBe(true);
  });
});

// Regressão de uma falha real: a API REST/GraphQL do Payload é pública e não
// passa pelas páginas do site. Enquanto `read` foi `() => true`, qualquer um
// lia rascunho e matéria agendada em /api/articles?draft=true — furo de
// embargo. Estes testes existem para que isso não volte.
describe("canReadArticle", () => {
  it("a redação enxerga tudo, inclusive rascunho", () => {
    for (const role of ["admin", "editor-chefe", "editor", "reporter", "colunista"] as Role[]) {
      expect(run(canReadArticle, user(role))).toBe(true);
    }
  });

  it("anônimo só alcança o que já está publicado e no ar", () => {
    const where = run(canReadArticle, null) as {
      and: Record<string, unknown>[];
    };
    // Nunca pode ser `true`: isso reabriria o vazamento.
    expect(where).not.toBe(true);
    expect(where.and).toHaveLength(2);
    expect(where.and[0]).toEqual({ _status: { equals: "published" } });
    expect(where.and[1]).toHaveProperty("publishedAt");
  });

  it("comercial não é redação e também fica restrito ao público", () => {
    expect(run(canReadArticle, user("comercial"))).not.toBe(true);
  });
});

describe("canReadBreakingNews", () => {
  it("a redação enxerga chamadas agendadas", () => {
    expect(run(canReadBreakingNews, user("editor"))).toBe(true);
  });

  it("anônimo só vê o que está ativo e dentro da janela", () => {
    const where = run(canReadBreakingNews, null) as {
      and: Record<string, unknown>[];
    };
    expect(where).not.toBe(true);
    expect(where.and[0]).toEqual({ active: { equals: true } });
    expect(where.and).toHaveLength(3);
  });
});

describe("canCreateArticle", () => {
  it("gestores editoriais criam livremente", () => {
    for (const role of ["admin", "editor-chefe", "editor"] as Role[]) {
      expect(run(canCreateArticle, user(role))).toBe(true);
    }
  });

  it("repórter e colunista só criam com perfil de autor vinculado", () => {
    expect(run(canCreateArticle, user("reporter", { author: 3 }))).toBe(true);
    expect(run(canCreateArticle, user("colunista", { author: 4 }))).toBe(true);
    // Sem vínculo não há assinatura possível — bloqueia.
    expect(run(canCreateArticle, user("reporter"))).toBe(false);
    expect(run(canCreateArticle, user("colunista"))).toBe(false);
  });

  it("comercial e anônimo não criam matéria", () => {
    expect(run(canCreateArticle, user("comercial"))).toBe(false);
    expect(run(canCreateArticle, null)).toBe(false);
  });
});

describe("canUpdateArticle", () => {
  it("gestores editoriais editam qualquer matéria", () => {
    for (const role of ["admin", "editor-chefe", "editor"] as Role[]) {
      expect(run(canUpdateArticle, user(role))).toBe(true);
    }
  });

  it("repórter e colunista ficam restritos às próprias matérias", () => {
    // A regra vira filtro de consulta: só passa o que casa com o autor.
    expect(run(canUpdateArticle, user("reporter", { author: 12 }))).toEqual({
      author: { equals: 12 },
    });
    expect(run(canUpdateArticle, user("colunista", { author: 5 }))).toEqual({
      author: { equals: 5 },
    });
  });

  it("sem vínculo de autor, repórter e colunista não editam nada", () => {
    expect(run(canUpdateArticle, user("reporter"))).toBe(false);
    expect(run(canUpdateArticle, user("colunista"))).toBe(false);
  });

  it("comercial e anônimo não editam matéria", () => {
    expect(run(canUpdateArticle, user("comercial"))).toBe(false);
    expect(run(canUpdateArticle, null)).toBe(false);
  });
});

describe("isAdminOrSelf", () => {
  it("admin enxerga todos", () => {
    expect(run(isAdminOrSelf, user("admin"))).toBe(true);
  });

  it("demais papéis ficam restritos ao próprio registro", () => {
    const editor = user("editor");
    expect(run(isAdminOrSelf, editor)).toEqual({ id: { equals: editor.id } });
  });

  it("anônimo não passa", () => {
    expect(run(isAdminOrSelf, null)).toBe(false);
  });
});

describe("notificações e histórico editorial", () => {
  it("gestores veem notificações e histórico da redação", () => {
    expect(run(canReadEditorialNotification, user("editor"))).toBe(true);
    expect(run(canUpdateEditorialNotification, user("editor-chefe"))).toBe(true);
    expect(run(canReadEditorialEvent, user("admin"))).toBe(true);
  });

  it("produtores só veem a própria inbox e histórico do próprio autor", () => {
    const reporter = user("reporter", { author: 12 });

    expect(run(canReadEditorialNotification, reporter)).toEqual({
      recipient: { equals: reporter.id },
    });
    expect(run(canUpdateEditorialNotification, reporter)).toEqual({
      recipient: { equals: reporter.id },
    });
    expect(run(canReadEditorialEvent, reporter)).toEqual({
      articleAuthor: { equals: 12 },
    });
  });

  it("produtor sem autor vinculado não vê histórico editorial", () => {
    expect(run(canReadEditorialEvent, user("colunista"))).toBe(false);
    expect(run(canReadEditorialNotification, null)).toBe(false);
  });
});
