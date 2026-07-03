export const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";

export const SITE_NAME = "PoderSE";

export const SITE_TAGLINE = "Política de Sergipe";

export const SITE_DESCRIPTION =
  "Notícias, bastidores e análises sobre a política do estado de Sergipe: governo, ALESE, prefeituras, eleições e justiça.";

export function absoluteUrl(path: string): string {
  return new URL(path, SITE_URL).toString();
}
