"use client";

import { useActionState } from "react";
import {
  subscribeNewsletter,
  type NewsletterState,
} from "@/app/(site)/actions";

const initialState: NewsletterState = { status: "idle", message: "" };

export default function Newsletter({ source = "rodape" }: { source?: string }) {
  const [state, formAction, pending] = useActionState(
    subscribeNewsletter,
    initialState
  );

  return (
    <section
      id="newsletter"
      className="border border-rule border-t-4 border-t-brand p-5 scroll-mt-16"
    >
      <h2 className="font-serif font-black text-xl leading-snug">
        Receba o PoderSE no seu e-mail
      </h2>
      <p className="mt-2 text-sm text-muted leading-relaxed">
        O resumo diário da política sergipana, de segunda a sexta, antes das 8h.
        Grátis, com confirmação por e-mail.
      </p>

      {state.status === "success" ? (
        <p
          className="mt-4 border border-emerald-600 bg-emerald-50 text-emerald-800 px-3 py-2 text-sm"
          aria-live="polite"
        >
          {state.message}
        </p>
      ) : (
        <form action={formAction} className="mt-4 flex flex-col gap-2">
          <input type="hidden" name="source" value={source} />
          {/* Honeypot: oculto para humanos, isca para bots. */}
          <input
            type="text"
            name="website"
            tabIndex={-1}
            autoComplete="off"
            aria-hidden
            className="hidden"
          />
          <label htmlFor="newsletter-email" className="sr-only">
            Seu e-mail
          </label>
          <input
            id="newsletter-email"
            name="email"
            type="email"
            required
            placeholder="seu@email.com"
            className="border border-rule px-3 py-2 text-sm focus:outline-none focus:border-brand"
          />
          <button
            type="submit"
            disabled={pending}
            className="bg-brand hover:bg-brand-dark text-white text-sm font-bold uppercase tracking-wide px-4 py-2 transition-colors disabled:opacity-60"
          >
            {pending ? "Enviando…" : "Quero receber"}
          </button>
          {state.status === "error" && (
            <p className="text-xs text-brand" aria-live="polite">
              {state.message}
            </p>
          )}
        </form>
      )}

      <p className="mt-3 text-[11px] text-muted">
        Ao se cadastrar, você concorda com nossa{" "}
        <a href="/privacidade" className="underline hover:text-brand">
          política de privacidade
        </a>{" "}
        (LGPD).
      </p>
    </section>
  );
}
