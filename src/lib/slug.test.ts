import { describe, expect, it } from "vitest";
import { slugify } from "./slug";

describe("slugify", () => {
  it("remove acentos e normaliza", () => {
    expect(slugify("Eleições 2026")).toBe("eleicoes-2026");
    expect(slugify("ALESE aprova reforma")).toBe("alese-aprova-reforma");
  });

  it("colapsa separadores e apara hífens", () => {
    expect(slugify("  Governo & Justiça  ")).toBe("governo-justica");
    expect(slugify("a---b__c")).toBe("a-b-c");
  });

  it("lida com string vazia", () => {
    expect(slugify("")).toBe("");
  });
});
