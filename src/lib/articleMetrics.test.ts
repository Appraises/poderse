import type { Payload } from "payload";
import { describe, expect, it, vi } from "vitest";
import {
  classifyArticleSource,
  localDateKey,
  normalizeScrollDepth,
  rankMetrics,
  recordArticleMetric,
  sourceLabel,
  summarizeMetricWindow,
  type ArticleMetricDailyLike,
} from "./articleMetrics";

function metric(overrides: Partial<ArticleMetricDailyLike>): ArticleMetricDailyLike {
  return {
    date: "2026-07-29",
    slug: "materia",
    source: "direct",
    views: 0,
    ...overrides,
  };
}

describe("classifyArticleSource", () => {
  it("prioriza utm_source quando existe", () => {
    expect(
      classifyArticleSource({
        url: "https://poderse.com.br/noticia/a?utm_source=whatsapp",
        referrer: "https://google.com/search",
        siteUrl: "https://poderse.com.br",
      })
    ).toBe("whatsapp");
  });

  it("classifica Google, redes, WhatsApp, interno e direto por referrer", () => {
    expect(
      classifyArticleSource({
        referrer: "https://www.google.com/search?q=poderse",
        siteUrl: "https://poderse.com.br",
      })
    ).toBe("google");
    expect(
      classifyArticleSource({
        referrer: "https://l.facebook.com/l.php",
        siteUrl: "https://poderse.com.br",
      })
    ).toBe("social");
    expect(
      classifyArticleSource({
        referrer: "https://web.whatsapp.com/",
        siteUrl: "https://poderse.com.br",
      })
    ).toBe("whatsapp");
    expect(
      classifyArticleSource({
        referrer: "https://poderse.com.br/editoria/governo",
        siteUrl: "https://poderse.com.br",
      })
    ).toBe("internal");
    expect(classifyArticleSource({ siteUrl: "https://poderse.com.br" })).toBe(
      "direct"
    );
  });
});

describe("scroll depth", () => {
  it("normaliza milestones de leitura", () => {
    expect(normalizeScrollDepth(10)).toBeUndefined();
    expect(normalizeScrollDepth(25)).toBe(25);
    expect(normalizeScrollDepth(62)).toBe(50);
    expect(normalizeScrollDepth(100)).toBe(100);
  });
});

describe("metric windows", () => {
  const now = new Date("2026-07-29T12:00:00.000Z");

  it("calcula 7/30 dias, períodos anteriores e tendência", () => {
    const summary = summarizeMetricWindow(
      [
        metric({ date: "2026-07-29", views: 10, source: "google" }),
        metric({ date: "2026-07-23", views: 5, source: "social" }),
        metric({ date: "2026-07-20", views: 3, source: "direct" }),
        metric({ date: "2026-07-01", views: 7, source: "newsletter" }),
      ],
      now
    );

    expect(summary.views7).toBe(15);
    expect(summary.previousViews7).toBe(3);
    expect(summary.trend7).toBe(400);
    expect(summary.views30).toBe(25);
    expect(summary.previousViews30).toBe(0);
    expect(summary.trend30).toBe(100);
    expect(summary.topSource).toBe("google");
  });

  it("estima profundidade média com milestones cumulativos", () => {
    const summary = summarizeMetricWindow(
      [
        metric({
          date: "2026-07-29",
          views: 2,
          scroll25: 2,
          scroll50: 1,
          scroll75: 1,
          scroll100: 1,
        }),
      ],
      now
    );

    expect(summary.averageReadDepth).toBe(63);
  });

  it("rankeia autor e editoria por views", () => {
    const rows: ArticleMetricDailyLike[] = [
      metric({ author: 1, authorName: "Ana", category: 1, categoryName: "Governo", views: 5 }),
      metric({ author: 1, authorName: "Ana", category: 2, categoryName: "ALESE", views: 3 }),
      metric({ author: 2, authorName: "Beto", category: 1, categoryName: "Governo", views: 2 }),
    ];

    expect(rankMetrics(rows, "author", "2026-07-01", 2)).toEqual([
      { key: "1", label: "Ana", views: 8 },
      { key: "2", label: "Beto", views: 2 },
    ]);
    expect(rankMetrics(rows, "category", "2026-07-01", 1)).toEqual([
      { key: "1", label: "Governo", views: 7 },
    ]);
  });
});

describe("source labels and dates", () => {
  it("formata data local e labels", () => {
    expect(localDateKey(new Date("2026-07-29T12:00:00.000Z"))).toBe(
      "2026-07-29"
    );
    expect(sourceLabel("whatsapp")).toBe("WhatsApp");
    expect(sourceLabel("misterio")).toBe("Outros");
  });
});

describe("recordArticleMetric", () => {
  it("cria agregado diário de view com matéria publicada", async () => {
    const create = vi.fn();
    const update = vi.fn();
    const find = vi.fn(async (args: { collection: string }) => {
      if (args.collection === "articles") {
        return {
          docs: [
            {
              id: 7,
              title: "Matéria",
              slug: "materia",
              author: { id: 3, name: "Ana" },
              category: { id: 4, name: "Governo" },
              _status: "published",
              publishedAt: "2026-07-29T10:00:00.000Z",
            },
          ],
        };
      }
      return { docs: [] };
    });

    await recordArticleMetric(
      { find, create, update } as unknown as Payload,
      {
        slug: "materia",
        url: "https://poderse.com.br/noticia/materia?utm_source=google",
        now: new Date("2026-07-29T12:00:00.000Z"),
      }
    );

    expect(create).toHaveBeenCalledWith(
      expect.objectContaining({
        collection: "article-metrics-daily",
        data: expect.objectContaining({
          key: "2026-07-29:materia:google",
          views: 1,
          scroll25: 0,
          authorName: "Ana",
          categoryName: "Governo",
        }),
      })
    );
    expect(update).not.toHaveBeenCalled();
  });

  it("incrementa milestone quando o agregado já existe", async () => {
    const create = vi.fn();
    const update = vi.fn();
    const find = vi.fn(async (args: { collection: string }) => {
      if (args.collection === "articles") {
        return {
          docs: [
            {
              id: 7,
              title: "Matéria",
              slug: "materia",
              author: { id: 3, name: "Ana" },
              category: { id: 4, name: "Governo" },
              _status: "published",
              publishedAt: "2026-07-29T10:00:00.000Z",
            },
          ],
        };
      }
      return { docs: [{ id: 9, scroll75: 2 }] };
    });

    await recordArticleMetric(
      { find, create, update } as unknown as Payload,
      {
        slug: "materia",
        depth: 75,
        now: new Date("2026-07-29T12:00:00.000Z"),
      }
    );

    expect(update).toHaveBeenCalledWith(
      expect.objectContaining({
        collection: "article-metrics-daily",
        id: 9,
        data: { scroll75: 3 },
      })
    );
    expect(create).not.toHaveBeenCalled();
  });
});
