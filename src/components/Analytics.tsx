"use client";

import Script from "next/script";
import { useConsent } from "@/components/CookieConsent";

// Carrega a medição de audiência apenas quando (1) há provedor configurado por
// variável de ambiente e (2) o usuário consentiu com cookies. Suporta Plausible
// (sem cookies, recomendado) ou Google Analytics.
const PLAUSIBLE_DOMAIN = process.env.NEXT_PUBLIC_PLAUSIBLE_DOMAIN;
const PLAUSIBLE_SRC =
  process.env.NEXT_PUBLIC_PLAUSIBLE_SRC ?? "https://plausible.io/js/script.js";
const GA_ID = process.env.NEXT_PUBLIC_GA_ID;

export default function Analytics() {
  const consent = useConsent();

  if (consent !== "accepted") return null;

  if (PLAUSIBLE_DOMAIN) {
    return (
      <Script
        src={PLAUSIBLE_SRC}
        data-domain={PLAUSIBLE_DOMAIN}
        strategy="afterInteractive"
      />
    );
  }

  if (GA_ID) {
    return (
      <>
        <Script
          src={`https://www.googletagmanager.com/gtag/js?id=${GA_ID}`}
          strategy="afterInteractive"
        />
        <Script id="ga-init" strategy="afterInteractive">
          {`window.dataLayer = window.dataLayer || [];
function gtag(){dataLayer.push(arguments);}
gtag('js', new Date());
gtag('config', '${GA_ID}');`}
        </Script>
      </>
    );
  }

  return null;
}
