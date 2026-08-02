import config from "@payload-config";
import { getPayload } from "payload";
import {
  newsletterCampaignEmail,
  newsletterConfirmationEmail,
} from "@/lib/email/templates";
import { absoluteUrl } from "./site";
import type {
  Article,
  NewsletterCampaign,
  Subscriber,
} from "@/payload-types";

export async function sendConfirmationEmail(
  email: string,
  token: string
): Promise<void> {
  const payload = await getPayload({ config });
  const confirmUrl = absoluteUrl(`/newsletter/confirmar/${token}`);
  const template = newsletterConfirmationEmail({ confirmUrl });

  await payload.sendEmail({
    to: email,
    subject: template.subject,
    html: template.html,
    text: template.text,
  });
}

export async function sendNewsletterCampaign(
  campaign: NewsletterCampaign,
  subscriber: Subscriber,
  articles: Article[],
  options: { to?: string; trackingKey?: string } = {}
): Promise<void> {
  const payload = await getPayload({ config });
  const unsubscribeUrl = subscriber.unsubscribeToken
    ? absoluteUrl(`/newsletter/descadastrar/${subscriber.unsubscribeToken}`)
    : absoluteUrl("/privacidade");
  const template = newsletterCampaignEmail({
    campaign,
    subscriber,
    articles,
    unsubscribeUrl,
    trackingKey: options.trackingKey,
  });

  await payload.sendEmail({
    to: options.to ?? subscriber.email,
    subject: template.subject,
    html: template.html,
    text: template.text,
    headers: template.headers,
  });
}
