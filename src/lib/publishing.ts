import type { Where } from "payload";
import type { Article as PayloadArticle } from "@/payload-types";

// Portão de visibilidade pública, isolado do acesso a dados de propósito:
// é a regra que impede rascunho e matéria agendada de vazarem para o site,
// então precisa ser testável sem subir o Payload.
//
// `now` é injetável para tornar o comportamento determinístico em teste.

export function isPublishedDoc(
  doc: Pick<PayloadArticle, "_status" | "publishedAt">,
  now: number = Date.now()
): boolean {
  if (doc._status !== "published" || !doc.publishedAt) return false;
  return new Date(doc.publishedAt).getTime() <= now;
}

export function publishedWhere(extra?: Where, now: Date = new Date()): Where {
  const base: Where = {
    and: [
      { _status: { equals: "published" } },
      { publishedAt: { less_than_equal: now.toISOString() } },
    ],
  };
  // O filtro extra sempre entra num AND com a base — nunca a substitui, para
  // que um `or` do chamador não consiga afrouxar o portão.
  return extra ? { and: [base, extra] } : base;
}
