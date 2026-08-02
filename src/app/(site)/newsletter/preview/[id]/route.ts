import config from "@payload-config";
import { getPayload } from "payload";
import { newsletterCampaignEmail } from "@/lib/email/templates";
import type { Article, Subscriber } from "@/payload-types";

function authorized(request: Request): boolean {
  const url = new URL(request.url);
  const secret = request.headers.get("x-newsletter-secret") ?? url.searchParams.get("secret");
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
    const article = await payload.findByID({
      collection: "articles",
      id: value as number,
      depth: 1,
    });
    articles.push(article);
  }
  return articles;
}

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  if (!authorized(request)) {
    return Response.json({ ok: false, error: "unauthorized" }, { status: 401 });
  }

  const { id } = await params;
  const payload = await getPayload({ config });
  const campaign = await payload.findByID({
    collection: "newsletter-campaigns",
    id,
    depth: 1,
  });
  const articles = await resolveArticles(campaign.articles ?? []);
  const subscriber = {
    id: 0,
    email: "preview@poderse.com.br",
  } as Subscriber;
  const rendered = newsletterCampaignEmail({
    campaign,
    subscriber,
    articles,
    unsubscribeUrl: "https://poderse.com.br/privacidade",
  });

  const format = new URL(request.url).searchParams.get("format");
  if (format === "text") {
    return new Response(rendered.text, {
      headers: { "content-type": "text/plain; charset=utf-8" },
    });
  }
  return new Response(rendered.html, {
    headers: { "content-type": "text/html; charset=utf-8" },
  });
}
