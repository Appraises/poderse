// Validação de URLs de destino usadas em redirecionamento.
//
// O clique de anúncio manda o leitor para uma URL vinda do banco. Sem
// validação, um usuário do comercial (o papel de menor confiança com acesso a
// conteúdo) transformaria o domínio do portal num redirecionador de phishing:
// poderse.com.br/ads/click/5 levando a um site falso, com a credibilidade do
// veículo emprestada ao golpe. Esquemas como javascript: e data: também ficam
// de fora.

const ALLOWED_PROTOCOLS = new Set(["http:", "https:"]);

/**
 * Devolve a URL apenas se for http(s) absoluta; caso contrário, null.
 * Caminhos internos que começam com "/" são aceitos como relativos seguros.
 */
export function safeExternalUrl(value: unknown): string | null {
  const raw = typeof value === "string" ? value.trim() : "";
  if (!raw) return null;

  // Caminho interno: seguro, desde que não seja "//host" (URL protocolo-relativa).
  if (raw.startsWith("/") && !raw.startsWith("//")) return raw;

  try {
    const url = new URL(raw);
    return ALLOWED_PROTOCOLS.has(url.protocol) ? url.toString() : null;
  } catch {
    return null;
  }
}
