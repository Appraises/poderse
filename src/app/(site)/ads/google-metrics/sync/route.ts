import { GoogleAdMetricsConfigError } from "@/lib/googleAdMetrics";
import { syncGoogleAdMetrics } from "@/lib/googleAdMetricsSync";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function readSecret(request: Request): string {
  return (
    request.headers.get("x-google-ad-metrics-secret") ??
    request.headers.get("authorization")?.replace(/^Bearer\s+/i, "") ??
    ""
  );
}

async function readOptions(request: Request) {
  if (!request.headers.get("content-type")?.includes("application/json")) {
    return {};
  }
  let body: {
    startDate?: unknown;
    endDate?: unknown;
    lookbackDays?: unknown;
  };
  try {
    body = (await request.json()) as typeof body;
  } catch {
    throw new GoogleAdMetricsConfigError("JSON inválido no corpo da requisição.");
  }
  return {
    startDate:
      typeof body.startDate === "string" ? body.startDate : undefined,
    endDate: typeof body.endDate === "string" ? body.endDate : undefined,
    lookbackDays:
      typeof body.lookbackDays === "number" ? body.lookbackDays : undefined,
  };
}

export async function POST(request: Request) {
  const secret = process.env.GOOGLE_AD_METRICS_CRON_SECRET;
  if (!secret) {
    return Response.json(
      { ok: false, error: "GOOGLE_AD_METRICS_CRON_SECRET não configurado." },
      { status: 503 }
    );
  }
  if (readSecret(request) !== secret) {
    return Response.json({ ok: false, error: "Não autorizado." }, { status: 401 });
  }

  try {
    const result = await syncGoogleAdMetrics(await readOptions(request));
    return Response.json(result);
  } catch (error) {
    const status = error instanceof GoogleAdMetricsConfigError ? 400 : 502;
    return Response.json(
      {
        ok: false,
        error: error instanceof Error ? error.message : "Falha desconhecida.",
      },
      { status }
    );
  }
}
