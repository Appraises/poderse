import config from "@payload-config";
import { getPayload } from "payload";

const PIXEL = Buffer.from(
  "R0lGODlhAQABAPAAAP///wAAACH5BAAAAAAALAAAAAABAAEAAAICRAEAOw==",
  "base64"
);

function cleanKey(value: string): string {
  return value.replace(/\.gif$/i, "");
}

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ key: string }> }
) {
  const { key } = await params;
  const payload = await getPayload({ config });
  const deliveryKey = cleanKey(key);

  try {
    const result = await payload.find({
      collection: "newsletter-deliveries",
      where: { key: { equals: deliveryKey } },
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
          openedAt: delivery.openedAt ?? now,
          openCount: (delivery.openCount ?? 0) + 1,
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
        data: { openCount: (campaign.openCount ?? 0) + 1 },
      });
    }
  } catch {
    // Pixels precisam ser silenciosos: sempre retorna a imagem.
  }

  return new Response(PIXEL, {
    headers: {
      "content-type": "image/gif",
      "cache-control": "no-store, max-age=0",
    },
  });
}
