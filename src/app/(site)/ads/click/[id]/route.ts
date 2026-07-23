import config from "@payload-config";
import { getPayload } from "payload";
import { redirect } from "next/navigation";
import { recordAdEvent } from "@/lib/content";

interface Props {
  params: Promise<{ id: string }>;
}

export async function GET(request: Request, { params }: Props) {
  const { id } = await params;
  const campaignID = Number(id);
  const { searchParams } = new URL(request.url);
  const slot = searchParams.get("slot") ?? "";

  if (!campaignID) redirect("/");

  const payload = await getPayload({ config });
  const campaign = await payload.findByID({
    collection: "ad-campaigns",
    id: campaignID,
    depth: 0,
  });

  if (slot) {
    try {
      await recordAdEvent(campaignID, slot, "click");
    } catch {
      // Metrics should never block the ad click.
    }
  }

  redirect(campaign.targetUrl || "/");
}
