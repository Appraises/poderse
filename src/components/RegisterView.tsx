"use client";

import { useEffect } from "react";
import { registerArticleMetric } from "@/app/(site)/actions";

const milestones = [25, 50, 75, 100] as const;

function safeSessionGet(key: string) {
  try {
    return sessionStorage.getItem(key);
  } catch {
    return null;
  }
}

function safeSessionSet(key: string) {
  try {
    sessionStorage.setItem(key, "1");
  } catch {
    // Storage pode estar indisponivel em alguns modos privados.
  }
}

function pageDepth(): number {
  const doc = document.documentElement;
  const scrollable = doc.scrollHeight - window.innerHeight;
  if (scrollable <= 0) return 100;
  return Math.min(100, Math.round((window.scrollY / scrollable) * 100));
}

function metricPayload(slug: string, depth?: number) {
  return {
    slug,
    url: window.location.href,
    referrer: document.referrer || undefined,
    depth,
  };
}

// Registra uma visualizacao e milestones de leitura por materia, no maximo uma
// vez por sessao do navegador. O servidor ainda aplica rate limit por IP+materia.
export default function RegisterView({ slug }: { slug: string }) {
  useEffect(() => {
    const viewKey = `metric:${slug}:view`;
    if (!safeSessionGet(viewKey)) {
      safeSessionSet(viewKey);
      void registerArticleMetric(metricPayload(slug));
    }

    function trackDepth() {
      const currentDepth = pageDepth();
      for (const milestone of milestones) {
        if (currentDepth < milestone) continue;
        const key = `metric:${slug}:scroll:${milestone}`;
        if (safeSessionGet(key)) continue;
        safeSessionSet(key);
        void registerArticleMetric(metricPayload(slug, milestone));
      }
    }

    trackDepth();
    window.addEventListener("scroll", trackDepth, { passive: true });
    window.addEventListener("resize", trackDepth);
    return () => {
      window.removeEventListener("scroll", trackDepth);
      window.removeEventListener("resize", trackDepth);
    };
  }, [slug]);

  return null;
}
