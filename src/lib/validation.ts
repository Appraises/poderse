const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** Validação simples de e-mail para formulários públicos (newsletter). */
export function isValidEmail(value: string): boolean {
  return EMAIL_RE.test(value.trim());
}

/** Normaliza um e-mail para armazenamento (minúsculas, sem espaços). */
export function normalizeEmail(value: string): string {
  return value.trim().toLowerCase();
}
