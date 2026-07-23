import { recordAdEvent } from "@/lib/content";

export async function POST(request: Request) {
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
    await recordAdEvent(campaignID, slot, "impression");
    return Response.json({ ok: true });
  } catch {
    return Response.json({ ok: false }, { status: 400 });
  }
}
