import { describe, expect, it } from "vitest";
import { isValidEmail, normalizeEmail } from "./validation";

describe("isValidEmail", () => {
  it("aceita e-mails válidos", () => {
    expect(isValidEmail("leitor@poderse.com.br")).toBe(true);
    expect(isValidEmail("  a@b.co  ")).toBe(true);
  });

  it("rejeita e-mails inválidos", () => {
    expect(isValidEmail("")).toBe(false);
    expect(isValidEmail("sem-arroba")).toBe(false);
    expect(isValidEmail("a@b")).toBe(false);
    expect(isValidEmail("a @b.com")).toBe(false);
  });
});

describe("normalizeEmail", () => {
  it("apara espaços e converte para minúsculas", () => {
    expect(normalizeEmail("  Leitor@PoderSE.com.BR ")).toBe(
      "leitor@poderse.com.br"
    );
  });
});
