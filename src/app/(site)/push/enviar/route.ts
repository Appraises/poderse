import config from "@payload-config";
import { getPayload } from "payload";
import { isPushConfigured, sendPush } from "@/lib/push";
import { absoluteUrl } from "@/lib/site";
import type { Article, PushCampaign } from "@/payload-types";

// Dispara uma notificação para todos os aparelhos inscritos.
//
// Protegido pelo mesmo segredo do cron da newsletter em espírito: é uma
// operação de difusão, não pode ficar aberta. Chamado pela redação (ou por um
// hook de publicação) informando o slug da matéria.

export async function POST(request: Request) {
  const secret = request.headers.get("x-push-secret");
  if (!process.env.PUSH_SECRET) {
    return Response.json({ ok: false, error: "missing_secret" }, { status: 500 });
  }
  if (secret !== process.env.PUSH_SECRET) {
    return Response.json({ ok: false, error: "unauthorized" }, { status: 401 });
  }
  if (!isPushConfigured()) {
    return Response.json(
      { ok: false, error: "vapid_nao_configurado" },
      { status: 503 }
    );
  }

  let body: {
    campaignId?: string | number;
    slug?: string;
    title?: string;
    message?: string;
    segment?: string;
  };
  try {
    body = await request.json();
  } catch {
    return Response.json({ ok: false, error: "bad_request" }, { status: 400 });
  }

  const payload = await getPayload({ config });
  let campaign: PushCampaign | undefined;
  let slug = String(body.slug ?? "").trim();
  let segment = String(body.segment ?? "geral").trim() || "geral";

  if (body.campaignId) {
    campaign = await payload.findByID({
      collection: "push-campaigns",
      id: body.campaignId,
      depth: 1,
      overrideAccess: true,
    });
    segment = campaign.segment;
    if (typeof campaign.article === "object" && campaign.article) {
      slug = (campaign.article as Article).slug;
    } else {
      const article = await payload.findByID({
        collection: "articles",
        id: campaign.article,
        depth: 0,
        overrideAccess: true,
      });
      slug = article.slug;
    }
    await payload.update({
      collection: "push-campaigns",
      id: campaign.id,
      overrideAccess: true,
      data: { status: "sending", lastError: null },
    });
  }

  if (!slug) {
    return Response.json({ ok: false, error: "slug_ausente" }, { status: 400 });
  }

  // A matéria precisa estar publicamente visível: notificar sobre rascunho
  // levaria o leitor a um 404.
  const found = await payload.find({
    collection: "articles",
    where: {
      and: [
        { slug: { equals: slug } },
        { _status: { equals: "published" } },
        { publishedAt: { less_than_equal: new Date().toISOString() } },
      ],
    },
    limit: 1,
    depth: 0,
  });
  const article = found.docs[0];
  if (!article) {
    return Response.json(
      { ok: false, error: "materia_nao_publicada" },
      { status: 404 }
    );
  }

  const subs = await payload.find({
    collection: "push-subscriptions",
    where: {
      and: [
        { active: { equals: true } },
        { segments: { contains: segment } },
      ],
    },
    limit: 1000,
    depth: 0,
  });

  const notification = {
    title: String(campaign?.title ?? body.title ?? "PoderSE").slice(0, 90),
    body: String(campaign?.message ?? body.message ?? article.title).slice(0, 160),
    url: absoluteUrl(`/noticia/${article.slug}`),
    icon: "/brand/poderse-selo-192.png",
  };

  const now = new Date().toISOString();
  let sent = 0;
  let removed = 0;
  let failed = 0;

  for (const sub of subs.docs) {
    const result = await sendPush(
      { endpoint: sub.endpoint, p256dh: sub.p256dh, auth: sub.auth },
      notification
    );

    if (result.status === "sent") {
      sent++;
      await payload.update({
        collection: "push-subscriptions",
        id: sub.id,
        data: { lastSentAt: now },
      });
    } else if (result.status === "gone") {
      // Aparelho não existe mais: desativa para não tentar de novo.
      removed++;
      await payload.update({
        collection: "push-subscriptions",
        id: sub.id,
        data: { active: false },
      });
    } else if (result.status === "error") {
      failed++;
    }
  }

  if (campaign) {
    await payload.update({
      collection: "push-campaigns",
      id: campaign.id,
      overrideAccess: true,
      data: {
        status: failed > 0 ? "failed" : "sent",
        sentAt: now,
        sentCount: sent,
        failedCount: failed,
        removedCount: removed,
        lastError: failed > 0 ? "Uma ou mais inscrições falharam." : null,
      },
    });
  }

  return Response.json({ ok: true, sent, removed, failed });
}
