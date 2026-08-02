// Extração de identificadores de URLs de plataformas.
//
// Regra de segurança: o editor nunca cola HTML/iframe cru — informa a URL e o
// portal monta o embed a partir de um domínio conhecido. Isso fecha o vetor de
// XSS por conteúdo inserido na matéria.

/** ID de um vídeo do YouTube, aceitando as formas comuns de URL. */
export function youtubeId(input: string): string | null {
  const raw = input.trim();
  if (!raw) return null;

  // Já é só o ID (11 caracteres do alfabeto do YouTube).
  if (/^[\w-]{11}$/.test(raw)) return raw;

  let url: URL;
  try {
    url = new URL(raw);
  } catch {
    return null;
  }

  const host = url.hostname.replace(/^www\./, "");
  let id: string | null = null;

  if (host === "youtu.be") {
    id = url.pathname.slice(1).split("/")[0] ?? null;
  } else if (host === "youtube.com" || host === "m.youtube.com" || host === "youtube-nocookie.com") {
    if (url.pathname === "/watch") {
      id = url.searchParams.get("v");
    } else if (url.pathname.startsWith("/embed/")) {
      id = url.pathname.slice("/embed/".length).split("/")[0] ?? null;
    } else if (url.pathname.startsWith("/shorts/")) {
      id = url.pathname.slice("/shorts/".length).split("/")[0] ?? null;
    } else if (url.pathname.startsWith("/live/")) {
      id = url.pathname.slice("/live/".length).split("/")[0] ?? null;
    }
  }

  return id && /^[\w-]{11}$/.test(id) ? id : null;
}

/** URL de incorporação do YouTube, sem cookies de rastreio. */
export function youtubeEmbedUrl(input: string): string | null {
  const id = youtubeId(input);
  return id ? `https://www.youtube-nocookie.com/embed/${id}` : null;
}

export interface SocialPost {
  platform: "x" | "instagram";
  url: string;
}

/**
 * Valida e normaliza a URL de um post do X/Twitter ou Instagram.
 * Retorna null para qualquer outro domínio — impede que o campo vire um
 * link arbitrário renderizado como conteúdo confiável.
 */
export function socialPost(input: string): SocialPost | null {
  const raw = input.trim();
  if (!raw) return null;

  let url: URL;
  try {
    url = new URL(raw);
  } catch {
    return null;
  }
  if (url.protocol !== "https:") return null;

  const host = url.hostname.replace(/^www\./, "");

  if (host === "twitter.com" || host === "x.com") {
    // Espera /usuario/status/123
    if (!/^\/[^/]+\/status\/\d+/.test(url.pathname)) return null;
    return { platform: "x", url: `https://x.com${url.pathname}` };
  }

  if (host === "instagram.com") {
    if (!/^\/(p|reel|tv)\/[\w-]+/.test(url.pathname)) return null;
    const clean = url.pathname.endsWith("/") ? url.pathname : `${url.pathname}/`;
    return { platform: "instagram", url: `https://www.instagram.com${clean}` };
  }

  return null;
}
