import { describe, expect, it } from "vitest";
import { SITEMAP_PAGE_SIZE, sitemapPageCount } from "./sitemap";

describe("sitemapPageCount", () => {
  it("usa um arquivo enquanto cabe na página", () => {
    expect(sitemapPageCount(1, 100)).toBe(1);
    expect(sitemapPageCount(100, 100)).toBe(1);
  });

  it("abre um novo arquivo ao ultrapassar a página", () => {
    expect(sitemapPageCount(101, 100)).toBe(2);
    expect(sitemapPageCount(200, 100)).toBe(2);
    expect(sitemapPageCount(201, 100)).toBe(3);
  });

  it("mantém ao menos um arquivo com banco vazio", () => {
    // Sem isso, um site novo não publicaria nem as URLs institucionais.
    expect(sitemapPageCount(0, 100)).toBe(1);
    expect(sitemapPageCount(-5, 100)).toBe(1);
    expect(sitemapPageCount(Number.NaN, 100)).toBe(1);
  });

  it("respeita o limite do Google com o tamanho padrão", () => {
    expect(SITEMAP_PAGE_SIZE).toBeLessThanOrEqual(50_000);
    // O caso que motivou a mudança: o teto antigo de 1.000 matérias.
    expect(sitemapPageCount(12_000)).toBe(3);
  });
});
