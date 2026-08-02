import { absoluteUrl } from "@/lib/site";

export function parsePageParam(value: string | undefined): number {
  return Math.max(1, Number(value) || 1);
}

export function paginatedPath(basePath: string, page: number): string {
  return page > 1 ? `${basePath}?page=${page}` : basePath;
}

export function paginatedCanonical(basePath: string, page: number): string {
  return absoluteUrl(paginatedPath(basePath, page));
}

export function paginatedTitle(title: string, page: number): string {
  return page > 1 ? `${title} - Página ${page}` : title;
}
