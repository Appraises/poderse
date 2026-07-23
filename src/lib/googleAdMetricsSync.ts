import config from "@payload-config";
import { getPayload, type Payload } from "payload";
import {
  fetchAdSenseReport,
  loadAdSenseMetricsConfig,
  mapAdSenseReportRows,
  resolveGoogleAdMetricsRange,
  type GoogleAdMetricRow,
} from "@/lib/googleAdMetrics";

interface SyncGoogleAdMetricsOptions {
  startDate?: string;
  endDate?: string;
  lookbackDays?: number;
}

export interface SyncGoogleAdMetricsResult {
  ok: true;
  provider: "adsense";
  account: string;
  startDate: string;
  endDate: string;
  fetched: number;
  created: number;
  updated: number;
  warnings: string[];
}

export async function upsertGoogleAdMetricRows(
  payload: Payload,
  rows: GoogleAdMetricRow[]
) {
  let created = 0;
  let updated = 0;

  for (const row of rows) {
    const existing = await payload.find({
      collection: "google-ad-metrics",
      where: { key: { equals: row.key } },
      limit: 1,
      depth: 0,
      overrideAccess: true,
    });
    const current = existing.docs[0];

    if (current) {
      await payload.update({
        collection: "google-ad-metrics",
        id: current.id,
        data: row,
        overrideAccess: true,
      });
      updated += 1;
      continue;
    }

    await payload.create({
      collection: "google-ad-metrics",
      data: row,
      overrideAccess: true,
    });
    created += 1;
  }

  return { created, updated };
}

export async function syncGoogleAdMetrics(
  options: SyncGoogleAdMetricsOptions = {}
): Promise<SyncGoogleAdMetricsResult> {
  const metricsConfig = loadAdSenseMetricsConfig();
  const range = resolveGoogleAdMetricsRange({
    startDate: options.startDate,
    endDate: options.endDate,
    lookbackDays:
      options.lookbackDays ??
      Number(process.env.GOOGLE_AD_METRICS_LOOKBACK_DAYS ?? 7),
  });
  const report = await fetchAdSenseReport(metricsConfig, range);
  const rows = mapAdSenseReportRows(report);
  const payload = await getPayload({ config });
  const write = await upsertGoogleAdMetricRows(payload, rows);

  return {
    ok: true,
    provider: "adsense",
    account: metricsConfig.account,
    startDate: range.startDate,
    endDate: range.endDate,
    fetched: rows.length,
    created: write.created,
    updated: write.updated,
    warnings: report.warnings ?? [],
  };
}
