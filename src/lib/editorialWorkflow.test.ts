import { describe, expect, it } from "vitest";
import {
  buildEditorialKanbanColumns,
  editorialStatusLabel,
  missingFieldsForEditorialStatus,
  normalizeEditorialStatus,
} from "./editorialWorkflow";

const body = {
  root: {
    type: "root",
    children: [{ type: "paragraph", children: [{ text: "Texto completo." }] }],
  },
};

describe("editorial workflow", () => {
  it("normaliza status antigo draft para escrevendo", () => {
    expect(normalizeEditorialStatus("draft")).toBe("writing");
    expect(editorialStatusLabel("draft")).toBe("Escrevendo");
  });

  it("só exige campos completos a partir de revisão", () => {
    expect(
      missingFieldsForEditorialStatus({
        editorialStatus: "pitch",
        title: "Pauta sem corpo",
      })
    ).toEqual([]);

    expect(
      missingFieldsForEditorialStatus({
        editorialStatus: "review",
        title: "Texto",
      })
    ).toEqual([
      "linha fina",
      "editoria",
      "autor",
      "imagem principal",
      "data de publicação",
      "slug",
      "corpo da matéria",
    ]);
  });

  it("monta colunas do Kanban ordenadas por atualização", () => {
    const columns = buildEditorialKanbanColumns([
      {
        id: 1,
        title: "Antiga",
        editorialStatus: "review",
        updatedAt: "2026-07-20T12:00:00.000Z",
        author: { name: "Ana" },
        category: { name: "Governo" },
      },
      {
        id: 2,
        title: "Nova",
        editorialStatus: "review",
        updatedAt: "2026-07-21T12:00:00.000Z",
        author: { name: "Bia" },
        category: { name: "ALESE" },
      },
      {
        id: 3,
        title: "Completa",
        editorialStatus: "published",
        updatedAt: "2026-07-22T12:00:00.000Z",
        author: { name: "Caio" },
        category: { name: "Eleições" },
      },
    ]);

    const review = columns.find((column) => column.status === "review");
    expect(review?.cards.map((card) => card.title)).toEqual(["Nova", "Antiga"]);
    expect(columns.find((column) => column.status === "published")?.cards[0]).toMatchObject({
      title: "Completa",
      author: "Caio",
      category: "Eleições",
    });
  });

  it("não reclama quando publicação já tem campos completos", () => {
    expect(
      missingFieldsForEditorialStatus({
        editorialStatus: "published",
        title: "Texto",
        subtitle: "Linha fina",
        category: 1,
        author: 2,
        image: 3,
        publishedAt: "2026-07-29T12:00:00.000Z",
        slug: "texto",
        body,
      })
    ).toEqual([]);
  });
});
