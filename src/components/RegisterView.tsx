"use client";

import { useEffect } from "react";
import { registerView } from "@/app/(site)/actions";

// Registra uma visualização por matéria, no máximo uma vez por sessão do
// navegador (sessionStorage evita recontagem em recarregamentos).
export default function RegisterView({ slug }: { slug: string }) {
  useEffect(() => {
    const key = `viewed:${slug}`;
    if (sessionStorage.getItem(key)) return;
    sessionStorage.setItem(key, "1");
    void registerView(slug);
  }, [slug]);

  return null;
}
