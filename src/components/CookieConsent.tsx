"use client";

import { useSyncExternalStore } from "react";

export const CONSENT_KEY = "poderse-consent";
export const CONSENT_EVENT = "poderse-consent-change";

export type ConsentValue = "accepted" | "rejected";

export function readConsent(): ConsentValue | null {
  if (typeof window === "undefined") return null;
  const v = window.localStorage.getItem(CONSENT_KEY);
  return v === "accepted" || v === "rejected" ? v : null;
}

// Store externo (localStorage + evento) exposto via useSyncExternalStore — o
// padrão recomendado para sincronizar React com um sistema externo sem
// setState dentro de efeito.
function subscribe(callback: () => void) {
  window.addEventListener(CONSENT_EVENT, callback);
  window.addEventListener("storage", callback);
  return () => {
    window.removeEventListener(CONSENT_EVENT, callback);
    window.removeEventListener("storage", callback);
  };
}

export function useConsent(): ConsentValue | null {
  return useSyncExternalStore(subscribe, readConsent, () => null);
}

function setConsent(value: ConsentValue) {
  window.localStorage.setItem(CONSENT_KEY, value);
  window.dispatchEvent(new CustomEvent(CONSENT_EVENT, { detail: value }));
}

export default function CookieConsent() {
  const consent = useConsent();

  // Já escolheu (ou ainda renderizando no servidor): não mostra o aviso.
  if (consent !== null) return null;

  return (
    <div
      role="dialog"
      aria-live="polite"
      aria-label="Aviso de cookies"
      className="fixed inset-x-0 bottom-0 z-50 border-t border-rule bg-white shadow-[0_-2px_12px_rgba(0,0,0,0.08)]"
    >
      <div className="mx-auto max-w-6xl px-4 py-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-sm text-muted leading-relaxed">
          Usamos cookies essenciais e, com seu consentimento, cookies de medição
          de audiência. Saiba mais na nossa{" "}
          <a href="/privacidade" className="underline hover:text-brand">
            política de privacidade
          </a>
          .
        </p>
        <div className="flex shrink-0 gap-2 text-sm font-bold">
          <button
            onClick={() => setConsent("rejected")}
            className="border border-rule hover:border-brand px-4 py-2 uppercase tracking-wide transition-colors"
          >
            Recusar
          </button>
          <button
            onClick={() => setConsent("accepted")}
            className="bg-brand hover:bg-brand-dark text-white px-4 py-2 uppercase tracking-wide transition-colors"
          >
            Aceitar
          </button>
        </div>
      </div>
    </div>
  );
}
