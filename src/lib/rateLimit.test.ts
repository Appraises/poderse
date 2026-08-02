import { beforeEach, describe, expect, it } from "vitest";
import {
  checkRateLimit,
  clientIp,
  isSameOrigin,
  resetRateLimits,
} from "./rateLimit";

beforeEach(() => {
  resetRateLimits();
});

describe("checkRateLimit", () => {
  it("permite até o limite e bloqueia o excedente", () => {
    const opts = { limit: 3, windowMs: 1000 };
    expect(checkRateLimit("a", opts, 0).allowed).toBe(true);
    expect(checkRateLimit("a", opts, 10).allowed).toBe(true);
    expect(checkRateLimit("a", opts, 20).allowed).toBe(true);
    expect(checkRateLimit("a", opts, 30).allowed).toBe(false);
  });

  it("libera novamente depois que a janela passa", () => {
    const opts = { limit: 1, windowMs: 1000 };
    expect(checkRateLimit("b", opts, 0).allowed).toBe(true);
    expect(checkRateLimit("b", opts, 500).allowed).toBe(false);
    expect(checkRateLimit("b", opts, 1001).allowed).toBe(true);
  });

  it("isola chaves diferentes", () => {
    const opts = { limit: 1, windowMs: 1000 };
    expect(checkRateLimit("ip1:artigo", opts, 0).allowed).toBe(true);
    expect(checkRateLimit("ip2:artigo", opts, 0).allowed).toBe(true);
    expect(checkRateLimit("ip1:artigo", opts, 0).allowed).toBe(false);
  });

  it("informa quantas tentativas restam", () => {
    const opts = { limit: 2, windowMs: 1000 };
    expect(checkRateLimit("c", opts, 0).remaining).toBe(1);
    expect(checkRateLimit("c", opts, 1).remaining).toBe(0);
  });
});

describe("clientIp", () => {
  const req = (headers: Record<string, string>) =>
    new Request("https://poderse.com.br/ads/track", { headers });

  it("usa o primeiro IP da cadeia x-forwarded-for", () => {
    expect(clientIp(req({ "x-forwarded-for": "203.0.113.7, 10.0.0.1" }))).toBe(
      "203.0.113.7"
    );
  });

  it("cai para x-real-ip quando não há forwarded", () => {
    expect(clientIp(req({ "x-real-ip": "198.51.100.2" }))).toBe("198.51.100.2");
  });

  it("não quebra sem cabeçalhos", () => {
    expect(clientIp(req({}))).toBe("desconhecido");
  });
});

describe("isSameOrigin", () => {
  const req = (headers: Record<string, string>) =>
    new Request("https://poderse.com.br/ads/track", {
      method: "POST",
      headers,
    });

  it("aceita origem igual à do site", () => {
    expect(isSameOrigin(req({ origin: "https://poderse.com.br" }))).toBe(true);
  });

  it("recusa origem externa", () => {
    expect(isSameOrigin(req({ origin: "https://site-malicioso.com" }))).toBe(
      false
    );
  });

  it("tolera ausência de origin e referer", () => {
    expect(isSameOrigin(req({}))).toBe(true);
  });

  it("recusa origem malformada", () => {
    expect(isSameOrigin(req({ origin: "não-é-url" }))).toBe(false);
  });
});
