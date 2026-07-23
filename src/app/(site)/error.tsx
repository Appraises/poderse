"use client";

import Link from "next/link";
import { useEffect } from "react";
import * as Sentry from "@sentry/nextjs";

export default function SiteError({
  error,
  unstable_retry,
}: {
  error: Error & { digest?: string };
  unstable_retry: () => void;
}) {
  useEffect(() => {
    Sentry.captureException(error);
  }, [error]);

  return (
    <div className="mx-auto max-w-3xl px-4 py-20 text-center">
      <p className="font-serif font-black text-5xl text-brand">Ops.</p>
      <h1 className="mt-4 font-serif font-black text-2xl sm:text-3xl">
        Algo deu errado ao carregar esta página
      </h1>
      <p className="mt-3 text-muted">
        Já registramos o problema. Você pode tentar novamente.
      </p>
      <div className="mt-8 flex flex-wrap items-center justify-center gap-3 text-sm font-bold">
        <button
          onClick={() => unstable_retry()}
          className="bg-brand hover:bg-brand-dark text-white uppercase tracking-wide px-5 py-2.5 transition-colors"
        >
          Tentar novamente
        </button>
        <Link
          href="/"
          className="border border-rule hover:border-brand uppercase tracking-wide px-5 py-2.5 transition-colors"
        >
          Voltar à home
        </Link>
      </div>
    </div>
  );
}
