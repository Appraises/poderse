import { recordAdEvent } from "@/lib/content";
import {
  checkRateLimit,
  clientIp,
  isSameOrigin,
  tooManyRequests,
} from "@/lib/rateLimit";

// Impressões alimentam o faturamento comercial, então o endpoint é público mas
// protegido: exige mesma origem e limita a contagem por IP.
//
// 10/min por IP+campanha+slot: folgado para leitura real (recarregar a página,
// navegar entre matérias com o mesmo anúncio) e apertado o bastante para que um
// laço de requisições não infle a métrica que é faturada.
const LIMIT = { limit: 10, windowMs: 60_000 };

export async function POST(request: Request) {
  if (!isSameOrigin(request)) {
    return Response.json({ ok: false, error: "bad_origin" }, { status: 403 });
  }

  try {
    const body = (await request.json()) as {
      campaignId?: string;
      slot?: string;
      event?: string;
    };
    const campaignID = Number(body.campaignId);
    const slot = String(body.slot ?? "").trim();
    if (!campaignID || !slot || body.event !== "impression") {
      return Response.json({ ok: false }, { status: 400 });
    }

    // Uma impressão por campanha+slot por IP dentro da janela: recarregar a
    // página conta, mas um laço de requisições não infla o número.
    const limit = checkRateLimit(
      `ad-impression:${clientIp(request)}:${campaignID}:${slot}`,
      LIMIT
    );
    if (!limit.allowed) return tooManyRequests(limit);

    await recordAdEvent(campaignID, slot, "impression");
    return Response.json({ ok: true });
  } catch {
    return Response.json({ ok: false }, { status: 400 });
  }
}
