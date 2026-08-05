export const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";

export const SITE_NAME = "PoderSE";

export const SITE_TAGLINE = "Política de Sergipe";

/** Assinatura oficial da marca (manual de identidade visual). */
export const SITE_SLOGAN = "Onde o poder vira notícia.";

export const SITE_DESCRIPTION =
  "Notícias, bastidores e análises sobre a política do estado de Sergipe: governo, ALESE, prefeituras, eleições e justiça.";

// Imagem padrão usada por WhatsApp, Facebook, X e outras plataformas quando
// a página não tem uma imagem editorial mais específica.
export const SITE_SOCIAL_IMAGE_PATH = "/brand/poderse-selo-512.png";

export function absoluteUrl(path: string): string {
  return new URL(path, SITE_URL).toString();
}
