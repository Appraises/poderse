// Paginação do sitemap.
//
// O limite do Google é 50 mil URLs por arquivo. Usamos uma fatia bem menor:
// arquivos menores são rastreados e revalidados mais rápido, e o custo de ter
// vários é irrelevante — o índice aponta para todos.
export const SITEMAP_PAGE_SIZE = 5_000;

/**
 * Quantos arquivos de sitemap são necessários para `total` matérias.
 * Sempre ao menos 1, para que o site com banco vazio ainda publique a página
 * de URLs fixas.
 */
export function sitemapPageCount(
  total: number,
  pageSize: number = SITEMAP_PAGE_SIZE
): number {
  if (!Number.isFinite(total) || total <= 0) return 1;
  return Math.max(1, Math.ceil(total / pageSize));
}
