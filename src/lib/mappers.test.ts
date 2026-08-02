import { describe, expect, it } from "vitest";
import type {
  AdCampaign as PayloadAdCampaign,
  Article as PayloadArticle,
  Author as PayloadAuthor,
  Category as PayloadCategory,
} from "@/payload-types";
import {
  mapAd,
  mapArticle,
  mapAuthor,
  mapCategory,
  mediaImage,
} from "./mappers";

// O risco real destes mapeadores: uma relação pode chegar populada (objeto,
// com depth >= 1) ou como simples id (número, com depth 0). Tratar isso errado
// publica matéria sem assinatura, sem editoria ou sem foto — e o site não
// quebra, só sai errado, que é pior porque passa despercebido.

const corpo = { root: { type: "root", children: [] } } as PayloadArticle["body"];

function artigo(over: Partial<PayloadArticle> = {}): PayloadArticle {
  return {
    id: 1,
    title: "ALESE aprova reforma",
    slug: "alese-aprova-reforma",
    subtitle: "Texto de apoio.",
    category: 3,
    author: 7,
    image: 9,
    publishedAt: "2026-07-01T12:00:00.000Z",
    body: corpo,
    updatedAt: "2026-07-01T12:00:00.000Z",
    createdAt: "2026-07-01T12:00:00.000Z",
    ...over,
  } as PayloadArticle;
}

describe("mediaImage", () => {
  it("extrai url e alt de uma mídia populada", () => {
    expect(mediaImage({ url: "/foto.jpg", alt: "Sessão" })).toEqual({
      src: "/foto.jpg",
      alt: "Sessão",
    });
  });

  it("devolve indefinido quando a relação veio só como id", () => {
    expect(mediaImage(9)).toBeUndefined();
    expect(mediaImage(null)).toBeUndefined();
    expect(mediaImage(undefined)).toBeUndefined();
  });

  it("não quebra com mídia sem url ou alt", () => {
    expect(mediaImage({})).toEqual({ src: "", alt: "" });
  });
});

describe("mapArticle", () => {
  it("preenche autor, editoria e imagem quando vêm populados", () => {
    const doc = artigo({
      category: { id: 3, slug: "alese", name: "ALESE" } as PayloadCategory,
      author: {
        id: 7,
        slug: "helena-dantas",
        name: "Helena Dantas",
        role: "Colunista",
      } as PayloadAuthor,
      image: {
        id: 9,
        url: "/f.jpg",
        alt: "Plenário",
        caption: "Votação",
        credit: "Agência",
      } as never,
    });
    const a = mapArticle(doc);
    expect(a.categorySlug).toBe("alese");
    expect(a.categoryName).toBe("ALESE");
    expect(a.author).toBe("Helena Dantas");
    expect(a.authorSlug).toBe("helena-dantas");
    expect(a.image).toEqual({
      src: "/f.jpg",
      alt: "Plenário",
      caption: "Votação",
      credit: "Agência",
    });
  });

  it("degrada sem quebrar quando as relações são apenas ids", () => {
    const a = mapArticle(artigo());
    expect(a.categorySlug).toBe("");
    expect(a.author).toBe("");
    expect(a.authorSlug).toBeUndefined();
    expect(a.image.src).toBe("");
    // O essencial da matéria continua íntegro.
    expect(a.title).toBe("ALESE aprova reforma");
    expect(a.slug).toBe("alese-aprova-reforma");
    expect(a.updatedAt).toBe("2026-07-01T12:00:00.000Z");
    expect(a.readingTimeMinutes).toBe(1);
  });

  it("achata as tags para lista de texto", () => {
    const a = mapArticle(
      artigo({ tags: [{ tag: "Eleições 2026" }, { tag: "ALESE" }] as never })
    );
    expect(a.tags).toEqual(["Eleições 2026", "ALESE"]);
    expect(a.tagSlugs).toEqual(["eleicoes-2026", "alese"]);
  });

  it("prefere tags canônicas e preserva tags legadas como fallback", () => {
    const a = mapArticle(
      artigo({
        canonicalTags: [
          { id: 1, name: "Eleições", slug: "eleicoes" },
          { id: 2, name: "Bastidores", slug: "bastidores" },
        ],
        tags: [{ tag: "Eleições" }, { tag: "Agenda" }],
      } as never)
    );

    expect(a.tags).toEqual(["Eleições", "Bastidores", "Agenda"]);
    expect(a.tagSlugs).toEqual(["eleicoes", "bastidores", "agenda"]);
  });

  it("trata ausência de tags como lista vazia", () => {
    expect(mapArticle(artigo()).tags).toEqual([]);
  });

  it("usa os campos de SEO quando preenchidos", () => {
    const a = mapArticle(
      artigo({
        meta: {
          title: "Título do Google",
          description: "Descrição.",
          image: { id: 4, url: "/og.jpg" },
        },
      } as never)
    );
    expect(a.metaTitle).toBe("Título do Google");
    expect(a.metaDescription).toBe("Descrição.");
    expect(a.ogImage).toBe("/og.jpg");
  });

  it("calcula tempo de leitura a partir do corpo", () => {
    const words = Array.from({ length: 201 }, (_, i) => ({
      text: `palavra${i}`,
    }));
    const a = mapArticle(
      artigo({
        body: {
          root: {
            type: "root",
            children: [{ type: "paragraph", children: words }],
          },
        } as never,
      })
    );
    expect(a.readingTimeMinutes).toBe(2);
  });

  it("deixa o SEO indefinido para o site cair no padrão", () => {
    const a = mapArticle(artigo());
    expect(a.metaTitle).toBeUndefined();
    expect(a.ogImage).toBeUndefined();
  });
});

describe("mapAuthor", () => {
  const base = {
    id: 1,
    slug: "helena-dantas",
    name: "Helena Dantas",
    role: "Colunista",
    initials: "HD",
    updatedAt: "",
    createdAt: "",
  } as PayloadAuthor;

  it("usa a cor padrão quando o avatar não foi escolhido", () => {
    expect(mapAuthor(base).avatarClass).toBe("bg-brand");
  });

  it("converte isColumnist em booleano de verdade", () => {
    expect(mapAuthor(base).isColumnist).toBe(false);
    expect(mapAuthor({ ...base, isColumnist: true }).isColumnist).toBe(true);
  });

  it("converte nulos do banco em indefinido", () => {
    const a = mapAuthor({ ...base, bio: null, email: null } as PayloadAuthor);
    expect(a.bio).toBeUndefined();
    expect(a.email).toBeUndefined();
  });

  it("mapeia campos sociais de SEO", () => {
    const a = mapAuthor({
      ...base,
      meta: {
        title: "Helena no Google",
        description: "Bio para busca",
        image: { id: 4, url: "/helena-og.jpg", alt: "Helena" },
      },
    } as never);
    expect(a.seoTitle).toBe("Helena no Google");
    expect(a.seoDescription).toBe("Bio para busca");
    expect(a.socialImage).toEqual({ src: "/helena-og.jpg", alt: "Helena" });
  });
});

describe("mapCategory", () => {
  it("mapeia editoria e trata descrição nula", () => {
    const c = mapCategory({
      id: 1,
      slug: "governo",
      name: "Governo",
      description: null,
    } as PayloadCategory);
    expect(c).toEqual({
      slug: "governo",
      name: "Governo",
      description: undefined,
      seoTitle: undefined,
      seoDescription: undefined,
      socialImage: undefined,
    });
  });

  it("mapeia SEO de editoria", () => {
    const c = mapCategory({
      id: 1,
      slug: "governo",
      name: "Governo",
      meta: {
        title: "Governo SE",
        description: "Cobertura do governo",
        image: { id: 5, url: "/governo-og.jpg", alt: "Governo" },
      },
    } as never);
    expect(c.seoTitle).toBe("Governo SE");
    expect(c.seoDescription).toBe("Cobertura do governo");
    expect(c.socialImage).toEqual({ src: "/governo-og.jpg", alt: "Governo" });
  });
});

describe("mapAd", () => {
  const base = {
    id: 1,
    title: "Campanha",
    advertiser: "Anunciante",
    slot: "home-leaderboard",
    status: "active",
    updatedAt: "",
    createdAt: "",
  } as PayloadAdCampaign;

  it("assume veiculação interna quando o provedor não foi definido", () => {
    expect(mapAd(base).provider).toBe("internal");
  });

  it("preserva o provedor Google quando informado", () => {
    expect(mapAd({ ...base, provider: "google" }).provider).toBe("google");
  });
});
