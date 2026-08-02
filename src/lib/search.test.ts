import { describe, expect, it } from "vitest";
import type { Article } from "./types";
import {
  articleMatchesTag,
  paginateSearchResults,
  scoreArticleForSearch,
  sortArticlesForSearch,
} from "./search";

const body = {
  root: {
    type: "root",
    children: [
      {
        type: "paragraph",
        children: [{ text: "Texto sobre orçamento público e eleições." }],
      },
    ],
  },
} as Article["body"];

function article(overrides: Partial<Article> = {}): Article {
  return {
    slug: "materia",
    title: "Governo anuncia pacote",
    subtitle: "Medida chega à ALESE",
    categorySlug: "governo",
    categoryName: "Governo",
    author: "Ana Souza",
    authorSlug: "ana-souza",
    publishedAt: "2026-07-20T12:00:00.000Z",
    updatedAt: "2026-07-20T12:00:00.000Z",
    readingTimeMinutes: 1,
    image: { src: "/foto.jpg", alt: "", caption: "", credit: "" },
    body,
    tags: ["Eleições 2026"],
    tagSlugs: ["eleicoes-2026"],
    ...overrides,
  };
}

describe("advanced search helpers", () => {
  it("pontua título acima de corpo e autor", () => {
    const titleHit = article({ title: "Orçamento define disputa" });
    const bodyHit = article({ title: "Outro assunto" });

    expect(scoreArticleForSearch(titleHit, "orçamento")).toBeGreaterThan(
      scoreArticleForSearch(bodyHit, "orçamento")
    );
  });

  it("filtra tags canônicas e legadas pelo slug", () => {
    expect(articleMatchesTag(article(), "eleicoes-2026")).toBe(true);
    expect(
      articleMatchesTag(article({ tags: ["Bastidores"], tagSlugs: [] }), "bastidores")
    ).toBe(true);
  });

  it("ordena por mais lidas só quando pedido", () => {
    const newest = article({
      slug: "nova",
      title: "Nova",
      publishedAt: "2026-07-29T12:00:00.000Z",
    });
    const mostRead = article({
      slug: "lida",
      title: "Lida",
      publishedAt: "2026-07-20T12:00:00.000Z",
    });
    const views = new Map([
      ["nova", 1],
      ["lida", 20],
    ]);

    expect(sortArticlesForSearch([mostRead, newest], "newest", views)[0].slug).toBe(
      "nova"
    );
    expect(
      sortArticlesForSearch([newest, mostRead], "most-read", views)[0].slug
    ).toBe("lida");
  });

  it("pagina resultados com mínimo seguro", () => {
    expect(paginateSearchResults([1, 2, 3], 2, 2)).toMatchObject({
      items: [3],
      page: 2,
      totalDocs: 3,
      totalPages: 2,
    });
  });
});
