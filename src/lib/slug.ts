import type { FieldHook } from "payload";

// Converte um texto em slug de URL (sem acentos, minúsculo, com hífens).
export function slugify(input: string): string {
  return input
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

// Hook de campo (beforeValidate) que gera o slug automaticamente a partir de
// outro campo (ex.: título) quando o slug está vazio, e normaliza o que for
// digitado à mão. Não sobrescreve um slug já preenchido em edições.
export const formatSlugHook =
  (fallbackField: string): FieldHook =>
  ({ value, data }) => {
    if (typeof value === "string" && value.trim().length > 0) {
      return slugify(value);
    }
    const fallback = data?.[fallbackField];
    if (typeof fallback === "string" && fallback.length > 0) {
      return slugify(fallback);
    }
    return value;
  };
