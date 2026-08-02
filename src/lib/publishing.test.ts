import { describe, expect, it } from "vitest";
import { isPublishedDoc, publishedWhere } from "./publishing";

// O portão de visibilidade pública decide o que o leitor anônimo enxerga.
// Uma falha aqui vaza rascunho ou fura o embargo de uma matéria agendada —
// num veículo jornalístico, isso é furo de pauta e quebra de confiança.

const AGORA = new Date("2026-07-26T12:00:00.000Z");
const AGORA_MS = AGORA.getTime();

describe("isPublishedDoc", () => {
  it("aceita matéria publicada com data já alcançada", () => {
    expect(
      isPublishedDoc(
        { _status: "published", publishedAt: "2026-07-26T11:59:00.000Z" },
        AGORA_MS
      )
    ).toBe(true);
  });

  it("recusa rascunho, mesmo com data passada", () => {
    expect(
      isPublishedDoc(
        { _status: "draft", publishedAt: "2026-01-01T00:00:00.000Z" },
        AGORA_MS
      )
    ).toBe(false);
  });

  it("recusa matéria agendada para o futuro", () => {
    expect(
      isPublishedDoc(
        { _status: "published", publishedAt: "2026-07-26T12:00:01.000Z" },
        AGORA_MS
      )
    ).toBe(false);
  });

  it("aceita exatamente no instante da publicação", () => {
    expect(
      isPublishedDoc(
        { _status: "published", publishedAt: AGORA.toISOString() },
        AGORA_MS
      )
    ).toBe(true);
  });
});

describe("publishedWhere", () => {
  it("exige status publicado e data já alcançada", () => {
    expect(publishedWhere(undefined, AGORA)).toEqual({
      and: [
        { _status: { equals: "published" } },
        { publishedAt: { less_than_equal: AGORA.toISOString() } },
      ],
    });
  });

  it("combina o filtro extra sem afrouxar o portão", () => {
    const where = publishedWhere({ slug: { equals: "uma-materia" } }, AGORA);
    // O filtro extra entra num AND com a base: nunca substitui a base.
    expect(where).toEqual({
      and: [
        {
          and: [
            { _status: { equals: "published" } },
            { publishedAt: { less_than_equal: AGORA.toISOString() } },
          ],
        },
        { slug: { equals: "uma-materia" } },
      ],
    });
  });

  it("mantém a base mesmo com filtro extra em OR", () => {
    // Um OR mal aninhado poderia vazar rascunho; a base fica fora dele.
    const where = publishedWhere(
      { or: [{ slug: { equals: "a" } }, { slug: { equals: "b" } }] },
      AGORA
    );
    const top = where.and as Record<string, unknown>[];
    expect(top).toHaveLength(2);
    expect(top[0]).toHaveProperty("and");
    expect(top[1]).toHaveProperty("or");
  });
});
