import { describe, expect, it } from "vitest";
import { absoluteUrl } from "./site";

describe("absoluteUrl", () => {
  it("resolve caminhos relativos contra o SITE_URL", () => {
    const url = absoluteUrl("/noticia/exemplo");
    expect(url).toMatch(/\/noticia\/exemplo$/);
    expect(url.startsWith("http")).toBe(true);
  });

  it("mantém a raiz", () => {
    expect(absoluteUrl("/")).toMatch(/\/$/);
  });
});
