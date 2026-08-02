import { describe, expect, it } from "vitest";
import { paginatedPath, paginatedTitle, parsePageParam } from "./seo";

describe("seo pagination helpers", () => {
  it("mantém a primeira página limpa e torna as demais únicas", () => {
    expect(paginatedPath("/ultimas", 1)).toBe("/ultimas");
    expect(paginatedPath("/ultimas", 3)).toBe("/ultimas?page=3");
  });

  it("normaliza page param", () => {
    expect(parsePageParam(undefined)).toBe(1);
    expect(parsePageParam("abc")).toBe(1);
    expect(parsePageParam("4")).toBe(4);
  });

  it("diferencia título paginado", () => {
    expect(paginatedTitle("Arquivo", 1)).toBe("Arquivo");
    expect(paginatedTitle("Arquivo", 2)).toBe("Arquivo - Página 2");
  });
});
