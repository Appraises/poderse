import { describe, expect, it } from "vitest";
import {
  countWords,
  estimateReadingTimeMinutes,
  lexicalToPlainText,
} from "./lexical";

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

describe("reading time", () => {
  it("conta palavras com acentos, numeros e apostrofos", () => {
    expect(countWords("Sergipe tem 3 decisoes d'agua hoje")).toBe(6);
  });

  it("arredonda o tempo de leitura para cima", () => {
    const text = Array.from({ length: 201 }, (_, i) => `palavra${i}`).join(" ");
    expect(estimateReadingTimeMinutes(text)).toBe(2);
  });

  it("usa no minimo um minuto", () => {
    expect(estimateReadingTimeMinutes("")).toBe(1);
    expect(estimateReadingTimeMinutes({ root: { children: [] } })).toBe(1);
  });
});
