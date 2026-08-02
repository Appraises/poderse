import config from "@payload-config";
import { getPayload } from "payload";
import { sendNewsletterCampaign } from "@/lib/newsletter";
import { isValidEmail, normalizeEmail } from "@/lib/validation";
import type { Article, Subscriber } from "@/payload-types";

function authorized(request: Request): boolean {
  const secret = request.headers.get("x-newsletter-secret");
  return Boolean(process.env.NEWSLETTER_CRON_SECRET && secret === process.env.NEWSLETTER_CRON_SECRET);
}

async function resolveArticles(values: unknown[]): Promise<Article[]> {
  const payload = await getPayload({ config });
  const articles: Article[] = [];
  for (const value of values) {
    if (typeof value === "object" && value) {
      articles.push(value as Article);
      continue;
    }
    articles.push(
      await payload.findByID({
        collection: "articles",
        id: value as number,
        depth: 1,
      })
    );
  }
  return articles;
}

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  if (!authorized(request)) {
    return Response.json({ ok: false, error: "unauthorized" }, { status: 401 });
  }

  const body = await request.json().catch(() => ({}));
  const email = normalizeEmail(String(body.email ?? ""));
  if (!isValidEmail(email)) {
    return Response.json({ ok: false, error: "email_invalido" }, { status: 400 });
  }

  const { id } = await params;
  const payload = await getPayload({ config });
  const campaign = await payload.findByID({
    collection: "newsletter-campaigns",
    id,
    depth: 1,
  });
  const subscriber = { id: 0, email } as Subscriber;
  const articles = await resolveArticles(campaign.articles ?? []);

  await sendNewsletterCampaign(campaign, subscriber, articles, {
    to: email,
  });

  return Response.json({ ok: true });
}
