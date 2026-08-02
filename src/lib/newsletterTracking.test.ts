import { describe, expect, it } from "vitest";
import {
  addNewsletterUTMs,
  newsletterClickUrl,
  newsletterOpenPixelUrl,
  safeNewsletterRedirect,
} from "./newsletterTracking";

describe("newsletter tracking", () => {
  it("adiciona UTMs sem sujar canonical original", () => {
    const tracked = addNewsletterUTMs(
      "https://poderse.com.br/noticia/texto",
      "campanha-1"
    );
    const url = new URL(tracked);

    expect(url.searchParams.get("utm_source")).toBe("newsletter");
    expect(url.searchParams.get("utm_campaign")).toBe("newsletter_campanha-1");
  });

  it("gera pixel e link de clique internos", () => {
    expect(newsletterOpenPixelUrl("abc")).toContain("/newsletter/open/abc.gif");
    expect(
      newsletterClickUrl("abc", "https://poderse.com.br/noticia/texto", "campanha-1")
    ).toContain("/newsletter/click/abc?");
  });

  it("bloqueia redirects inseguros", () => {
    expect(safeNewsletterRedirect("javascript:alert(1)")).toBe("/");
    expect(safeNewsletterRedirect("https://poderse.com.br/noticia/a")).toBe(
      "https://poderse.com.br/noticia/a"
    );
  });
});
