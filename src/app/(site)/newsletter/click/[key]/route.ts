import config from "@payload-config";
import { redirect } from "next/navigation";
import { getPayload } from "payload";
import { safeNewsletterRedirect } from "@/lib/newsletterTracking";

export async function GET(
  request: Request,
  { params }: { params: Promise<{ key: string }> }
) {
  const { key } = await params;
  const target = safeNewsletterRedirect(new URL(request.url).searchParams.get("url"));
  const payload = await getPayload({ config });

  try {
    const result = await payload.find({
      collection: "newsletter-deliveries",
      where: { key: { equals: key } },
      limit: 1,
      depth: 0,
      overrideAccess: true,
    });
    const delivery = result.docs[0];
    if (delivery) {
      const now = new Date().toISOString();
      await payload.update({
        collection: "newsletter-deliveries",
        id: delivery.id,
        overrideAccess: true,
        data: {
          clickedAt: delivery.clickedAt ?? now,
          clickCount: (delivery.clickCount ?? 0) + 1,
        },
      });
      const campaignID =
        typeof delivery.campaign === "object" ? delivery.campaign.id : delivery.campaign;
      const campaign = await payload.findByID({
        collection: "newsletter-campaigns",
        id: campaignID,
        depth: 0,
        overrideAccess: true,
      });
      await payload.update({
        collection: "newsletter-campaigns",
        id: campaignID,
        overrideAccess: true,
        data: { clickCount: (campaign.clickCount ?? 0) + 1 },
      });
    }
  } catch {
    // Clique não pode prender o leitor.
  }

  redirect(target);
}
