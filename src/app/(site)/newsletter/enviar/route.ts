import config from "@payload-config";
import { getPayload } from "payload";
import { sendNewsletterCampaign } from "@/lib/newsletter";
import type { Article } from "@/payload-types";

async function resolveArticles(values: unknown[]): Promise<Article[]> {
  const payload = await getPayload({ config });
  const articles: Article[] = [];
  for (const value of values) {
    if (typeof value === "object" && value) {
      articles.push(value as Article);
      continue;
    }
    const article = await payload.findByID({
      collection: "articles",
      id: value as number,
      depth: 1,
    });
    articles.push(article);
  }
  return articles;
}

export async function POST(request: Request) {
  const secret = request.headers.get("x-newsletter-secret");
  if (!process.env.NEWSLETTER_CRON_SECRET) {
    return Response.json({ ok: false, error: "missing_secret" }, { status: 500 });
  }
  if (secret !== process.env.NEWSLETTER_CRON_SECRET) {
    return Response.json({ ok: false, error: "unauthorized" }, { status: 401 });
  }

  const payload = await getPayload({ config });
  const now = new Date().toISOString();
  const campaigns = await payload.find({
    collection: "newsletter-campaigns",
    where: {
      and: [
        { status: { equals: "scheduled" } },
        {
          or: [
            { scheduledAt: { exists: false } },
            { scheduledAt: { less_than_equal: now } },
          ],
        },
      ],
    },
    limit: 5,
    depth: 1,
  });

  let sent = 0;
  let failed = 0;
  for (const campaign of campaigns.docs) {
    await payload.update({
      collection: "newsletter-campaigns",
      id: campaign.id,
      data: { status: "sending", lastError: null },
    });

    const subscribers = await payload.find({
      collection: "subscribers",
      where: {
        and: [
          { status: { equals: "active" } },
          { segments: { contains: campaign.segment } },
        ],
      },
      limit: 500,
    });
    const articles = await resolveArticles(campaign.articles ?? []);

    for (const subscriber of subscribers.docs) {
      const key = `${campaign.id}:${subscriber.id}`;
      const existing = await payload.find({
        collection: "newsletter-deliveries",
        where: { key: { equals: key } },
        limit: 1,
      });
      const previousDelivery = existing.docs[0];
      if (previousDelivery?.status === "sent") continue;

      try {
        await sendNewsletterCampaign(campaign, subscriber, articles, {
          trackingKey: key,
        });
        if (previousDelivery) {
          await payload.update({
            collection: "newsletter-deliveries",
            id: previousDelivery.id,
            data: { status: "sent", sentAt: now, error: null },
          });
        } else {
          await payload.create({
            collection: "newsletter-deliveries",
            data: {
              key,
              campaign: campaign.id,
              subscriber: subscriber.id,
              status: "sent",
              sentAt: now,
            },
          });
        }
        await payload.update({
          collection: "subscribers",
          id: subscriber.id,
          data: { lastSentAt: now },
        });
        sent++;
      } catch (err) {
        const error = err instanceof Error ? err.message : "Erro desconhecido";
        if (previousDelivery) {
          await payload.update({
            collection: "newsletter-deliveries",
            id: previousDelivery.id,
            data: { status: "failed", sentAt: now, error },
          });
        } else {
          await payload.create({
            collection: "newsletter-deliveries",
            data: {
              key,
              campaign: campaign.id,
              subscriber: subscriber.id,
              status: "failed",
              sentAt: now,
              error,
            },
          });
        }
        failed++;
      }
    }

    const [sentDeliveries, failedDeliveries] = await Promise.all([
      payload.count({
        collection: "newsletter-deliveries",
        where: {
          and: [
            { campaign: { equals: campaign.id } },
            { status: { equals: "sent" } },
          ],
        },
      }),
      payload.count({
        collection: "newsletter-deliveries",
        where: {
          and: [
            { campaign: { equals: campaign.id } },
            { status: { equals: "failed" } },
          ],
        },
      }),
    ]);

    await payload.update({
      collection: "newsletter-campaigns",
      id: campaign.id,
      data: {
        status: failedDeliveries.totalDocs > 0 ? "failed" : "sent",
        sentAt: now,
        sentCount: sentDeliveries.totalDocs,
        failedCount: failedDeliveries.totalDocs,
      },
    });
  }

  return Response.json({ ok: true, campaigns: campaigns.docs.length, sent, failed });
}
