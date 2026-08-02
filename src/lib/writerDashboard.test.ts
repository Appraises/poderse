import type { Payload } from "payload";
import { describe, expect, it, vi } from "vitest";
import type { User } from "@/payload-types";
import {
  getWriterDashboardData,
  shouldShowCompactWriterBlock,
  shouldUsePersonalWriterHome,
  summarizeWriterDashboard,
  type WriterDashboardSourceArticle,
} from "./writerDashboard";

type Role = User["role"];

function user(role: Role, extra: Partial<User> = {}): User {
  return {
    id: 1,
    email: `${role}@poderse.com.br`,
    role,
    updatedAt: "2026-01-01T00:00:00.000Z",
    createdAt: "2026-01-01T00:00:00.000Z",
    collection: "users",
    ...extra,
  } as User;
}

function article(
  overrides: Partial<WriterDashboardSourceArticle> = {}
): WriterDashboardSourceArticle {
  return {
    id: 1,
    title: "Texto de teste",
    slug: "texto-de-teste",
    editorialStatus: "draft",
    publishedAt: "2026-07-20T12:00:00.000Z",
    updatedAt: "2026-07-20T13:00:00.000Z",
    _status: "draft",
    ...overrides,
  };
}

describe("writer dashboard decisions", () => {
  it("usa home pessoal para repórter e colunista", () => {
    expect(shouldUsePersonalWriterHome(user("reporter"))).toBe(true);
    expect(shouldUsePersonalWriterHome(user("colunista"))).toBe(true);
    expect(shouldUsePersonalWriterHome(user("editor"))).toBe(false);
  });

  it("mostra bloco compacto para gestores com autor vinculado", () => {
    expect(shouldShowCompactWriterBlock(user("admin", { author: 7 }))).toBe(true);
    expect(shouldShowCompactWriterBlock(user("editor", { author: 7 }))).toBe(true);
    expect(shouldShowCompactWriterBlock(user("editor-chefe", { author: 7 }))).toBe(
      true
    );
    expect(shouldShowCompactWriterBlock(user("reporter", { author: 7 }))).toBe(
      false
    );
    expect(shouldShowCompactWriterBlock(user("editor"))).toBe(false);
  });
});

describe("summarizeWriterDashboard", () => {
  it("conta status e soma apenas views de matérias do autor", () => {
    const data = summarizeWriterDashboard(
      7,
      [
        article({ id: 1, slug: "rascunho", editorialStatus: "draft" }),
        article({ id: 2, slug: "revisao", editorialStatus: "review" }),
        article({
          id: 3,
          slug: "publicada",
          editorialStatus: "published",
          _status: "published",
        }),
      ],
      [
        { slug: "publicada", count: 10 },
        { slug: "publicada", count: 2 },
        { slug: "materia-de-outro-autor", count: 999 },
      ],
      [],
      new Date("2026-07-22T12:00:00.000Z").getTime()
    );

    expect(data.counts).toMatchObject({
      drafts: 1,
      review: 1,
      published: 1,
      totalViews: 12,
    });
    expect(data.mostViewed).toHaveLength(1);
    expect(data.mostViewed[0].slug).toBe("publicada");
  });

  it("ordena textos para continuar por atualização recente", () => {
    const data = summarizeWriterDashboard(
      7,
      [
        article({
          id: 1,
          title: "Mais antigo",
          slug: "mais-antigo",
          updatedAt: "2026-07-20T12:00:00.000Z",
        }),
        article({
          id: 2,
          title: "Mais recente",
          slug: "mais-recente",
          editorialStatus: "review",
          updatedAt: "2026-07-22T12:00:00.000Z",
        }),
        article({
          id: 3,
          title: "Publicado",
          slug: "publicado",
          editorialStatus: "published",
          _status: "published",
          updatedAt: "2026-07-23T12:00:00.000Z",
        }),
      ],
      [],
      [],
      new Date("2026-07-24T12:00:00.000Z").getTime()
    );

    expect(data.continueItems.map((item) => item.title)).toEqual([
      "Mais recente",
      "Mais antigo",
    ]);
  });

  it("resume métricas recentes sem misturar outro autor", () => {
    const data = summarizeWriterDashboard(
      7,
      [
        article({
          id: 1,
          slug: "publicada",
          editorialStatus: "published",
          _status: "published",
        }),
      ],
      [{ slug: "publicada", count: 100 }],
      [
        {
          date: "2026-07-24",
          slug: "publicada",
          source: "google",
          views: 12,
          scroll25: 10,
          scroll50: 8,
          scroll75: 4,
          scroll100: 2,
        },
        {
          date: "2026-07-24",
          slug: "outra",
          source: "google",
          views: 999,
        },
      ],
      new Date("2026-07-24T12:00:00.000Z").getTime()
    );

    expect(data.counts.totalViews).toBe(100);
    expect(data.counts.views7).toBe(12);
    expect(data.counts.views30).toBe(12);
    expect(data.topSourceLabel).toBe("Google");
    expect(data.mostViewedRecent[0].recentViews).toBe(12);
  });
});

describe("getWriterDashboardData", () => {
  it("não consulta o Payload quando o usuário não tem autor", async () => {
    const find = vi.fn();
    const data = await getWriterDashboardData(
      { find } as unknown as Payload,
      user("reporter")
    );

    expect(data.hasAuthor).toBe(false);
    expect(find).not.toHaveBeenCalled();
  });

  it("busca matérias pelo autor logado e cruza views pelos slugs encontrados", async () => {
    const find = vi.fn(async (args: { collection: string }) => {
      if (args.collection === "articles") {
        return {
          docs: [
            article({
              id: 11,
              slug: "texto-do-autor",
              editorialStatus: "published",
              _status: "published",
            }),
          ],
        };
      }
      if (args.collection === "article-metrics-daily") {
        return {
          docs: [
            {
              date: "2026-07-24",
              slug: "texto-do-autor",
              source: "google",
              views: 6,
            },
          ],
        };
      }
      return { docs: [{ slug: "texto-do-autor", count: 42 }] };
    });

    const data = await getWriterDashboardData(
      { find } as unknown as Payload,
      user("colunista", { author: 7 }),
      new Date("2026-07-24T12:00:00.000Z").getTime()
    );

    expect(find).toHaveBeenNthCalledWith(
      1,
      expect.objectContaining({
        collection: "articles",
        draft: true,
        overrideAccess: true,
        where: { author: { equals: 7 } },
      })
    );
    expect(find).toHaveBeenNthCalledWith(
      2,
      expect.objectContaining({
        collection: "article-views",
        overrideAccess: true,
        where: { slug: { equals: "texto-do-autor" } },
      })
    );
    expect(find).toHaveBeenNthCalledWith(
      3,
      expect.objectContaining({
        collection: "article-metrics-daily",
        overrideAccess: true,
      })
    );
    expect(data.counts.totalViews).toBe(42);
    expect(data.counts.views7).toBe(6);
  });
});
