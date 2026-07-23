import { describe, expect, it } from "vitest";
import { lexicalToPlainText } from "./lexical";

describe("lexicalToPlainText", () => {
  it("extrai o texto de parágrafos aninhados", () => {
    const doc = {
      root: {
        children: [
          { children: [{ text: "Primeiro" }, { text: "parágrafo" }] },
          { children: [{ text: "Segundo" }] },
        ],
      },
    };
    expect(lexicalToPlainText(doc)).toBe("Primeiro parágrafo Segundo");
  });

  it("colapsa espaços e apara as bordas", () => {
    const doc = { root: { children: [{ text: "  a   b  " }] } };
    expect(lexicalToPlainText(doc)).toBe("a b");
  });

  it("retorna string vazia para entradas inválidas", () => {
    expect(lexicalToPlainText(null)).toBe("");
    expect(lexicalToPlainText(undefined)).toBe("");
    expect(lexicalToPlainText("texto")).toBe("");
    expect(lexicalToPlainText({})).toBe("");
  });
});
