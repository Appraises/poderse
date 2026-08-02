import { describe, expect, it } from "vitest";
import { safeExternalUrl } from "./urls";

describe("safeExternalUrl", () => {
  it("aceita http e https", () => {
    expect(safeExternalUrl("https://anunciante.com.br/promo")).toBe(
      "https://anunciante.com.br/promo"
    );
    expect(safeExternalUrl("http://anunciante.com.br")).toBe(
      "http://anunciante.com.br/"
    );
  });

  it("aceita caminho interno relativo", () => {
    expect(safeExternalUrl("/anuncie")).toBe("/anuncie");
  });

  // O motivo da função existir: impedir que o clique de anúncio execute
  // script ou vire ponte de phishing com esquemas exóticos.
  it("recusa esquemas perigosos", () => {
    expect(safeExternalUrl("javascript:alert(document.cookie)")).toBeNull();
    expect(safeExternalUrl("data:text/html,<script>alert(1)</script>")).toBeNull();
    expect(safeExternalUrl("vbscript:msgbox(1)")).toBeNull();
    expect(safeExternalUrl("file:///etc/passwd")).toBeNull();
  });

  it("recusa URL protocolo-relativa, que escaparia para outro host", () => {
    expect(safeExternalUrl("//site-malicioso.com/phishing")).toBeNull();
  });

  it("recusa vazio e lixo", () => {
    expect(safeExternalUrl("")).toBeNull();
    expect(safeExternalUrl("   ")).toBeNull();
    expect(safeExternalUrl(null)).toBeNull();
    expect(safeExternalUrl(undefined)).toBeNull();
    expect(safeExternalUrl(123)).toBeNull();
    expect(safeExternalUrl("nao é uma url")).toBeNull();
  });
});
