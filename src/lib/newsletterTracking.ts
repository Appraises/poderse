import { absoluteUrl } from "./site";
import { safeExternalUrl } from "./urls";

export function addNewsletterUTMs(url: string, campaignID: string | number): string {
  const next = new URL(url, absoluteUrl("/"));
  next.searchParams.set("utm_source", "newsletter");
  next.searchParams.set("utm_medium", "email");
  next.searchParams.set("utm_campaign", `newsletter_${campaignID}`);
  return next.toString();
}

export function newsletterClickUrl(
  deliveryKey: string | undefined,
  targetUrl: string,
  campaignID: string | number
): string {
  const trackedTarget = addNewsletterUTMs(targetUrl, campaignID);
  if (!deliveryKey) return trackedTarget;
  return absoluteUrl(
    `/newsletter/click/${encodeURIComponent(deliveryKey)}?url=${encodeURIComponent(
      trackedTarget
    )}`
  );
}

export function newsletterOpenPixelUrl(deliveryKey?: string): string | undefined {
  if (!deliveryKey) return undefined;
  return absoluteUrl(`/newsletter/open/${encodeURIComponent(deliveryKey)}.gif`);
}

export function safeNewsletterRedirect(value: unknown): string {
  return safeExternalUrl(value) ?? "/";
}
