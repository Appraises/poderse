import config from "@payload-config";
import { getPayload } from "payload";
import { redirect } from "next/navigation";
import { recordAdEvent } from "@/lib/content";
import { checkRateLimit, clientIp } from "@/lib/rateLimit";
import { safeExternalUrl } from "@/lib/urls";

interface Props {
  params: Promise<{ id: string }>;
}

// Cliques repetidos do mesmo IP na mesma campanha/slot não são contabilizados,
// mas o redirecionamento sempre acontece: limitar métrica nunca pode impedir o
// leitor de chegar ao anunciante.
const LIMIT = { limit: 5, windowMs: 60_000 };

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
    const limit = checkRateLimit(
      `ad-click:${clientIp(request)}:${campaignID}:${slot}`,
      LIMIT
    );
    if (limit.allowed) {
      try {
        await recordAdEvent(campaignID, slot, "click");
      } catch {
        // Metrics should never block the ad click.
      }
    }
  }

  // Só redireciona para http(s): impede que o domínio do portal vire ponte
  // para phishing e barra esquemas como javascript:/data:.
  redirect(safeExternalUrl(campaign.targetUrl) ?? "/");
}
