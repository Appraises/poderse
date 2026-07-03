import Link from "next/link";

interface Props {
  basePath: string;
  page: number;
  totalPages: number;
  extraQuery?: Record<string, string>;
}

function pageHref(
  basePath: string,
  page: number,
  extraQuery: Record<string, string>
) {
  const params = new URLSearchParams(extraQuery);
  if (page > 1) params.set("page", String(page));
  const qs = params.toString();
  return qs ? `${basePath}?${qs}` : basePath;
}

export default function Pagination({
  basePath,
  page,
  totalPages,
  extraQuery = {},
}: Props) {
  if (totalPages <= 1) return null;

  return (
    <nav
      className="flex items-center justify-between border-t border-rule pt-4"
      aria-label="Paginação"
    >
      {page > 1 ? (
        <Link
          href={pageHref(basePath, page - 1, extraQuery)}
          className="text-sm font-bold text-brand hover:text-brand-dark"
        >
          ← Anteriores
        </Link>
      ) : (
        <span />
      )}
      <span className="text-xs text-muted">
        Página {page} de {totalPages}
      </span>
      {page < totalPages ? (
        <Link
          href={pageHref(basePath, page + 1, extraQuery)}
          className="text-sm font-bold text-brand hover:text-brand-dark"
        >
          Próximas →
        </Link>
      ) : (
        <span />
      )}
    </nav>
  );
}
