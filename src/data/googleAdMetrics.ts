import type { GoogleAdMetricRow } from "@/lib/googleAdMetrics";

const DEMO_AD_UNITS = [
  {
    id: "ca-pub-demo:home-leaderboard",
    name: "Home - leaderboard",
    baseImpressions: 18500,
    ctr: 0.021,
    rpm: 42.5,
  },
  {
    id: "ca-pub-demo:article-leaderboard",
    name: "Matéria - leaderboard",
    baseImpressions: 14200,
    ctr: 0.018,
    rpm: 36.2,
  },
  {
    id: "ca-pub-demo:home-sidebar-rectangle",
    name: "Home - retângulo lateral",
    baseImpressions: 9200,
    ctr: 0.025,
    rpm: 48.8,
  },
  {
    id: "ca-pub-demo:category-sidebar-rectangle",
    name: "Editoria - retângulo lateral",
    baseImpressions: 6800,
    ctr: 0.016,
    rpm: 31.4,
  },
] as const;

function dateOnly(date: Date): string {
  return date.toISOString().slice(0, 10);
}

export function createDemoGoogleAdMetrics(now = new Date()): GoogleAdMetricRow[] {
  const syncedAt = now.toISOString();
  const rows: GoogleAdMetricRow[] = [];

  for (let dayIndex = 1; dayIndex <= 21; dayIndex++) {
    const date = new Date(
      Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() - dayIndex)
    );
    const weekdayMultiplier = [0.82, 0.94, 1.02, 1.08, 1.12, 1.18, 0.9][
      date.getUTCDay()
    ];
    const trendMultiplier = 1 + (21 - dayIndex) * 0.012;

    for (const [slotIndex, unit] of DEMO_AD_UNITS.entries()) {
      const sourceID = unit.id;
      const metricDate = dateOnly(date);
      const variation = 1 + ((dayIndex + slotIndex) % 5) * 0.035;
      const impressions = Math.round(
        unit.baseImpressions * weekdayMultiplier * trendMultiplier * variation
      );
      const clicks = Math.round(impressions * unit.ctr);
      const estimatedEarnings = Number(
        ((impressions / 1000) * unit.rpm).toFixed(2)
      );
      const adRequests = Math.round(impressions * 1.18);
      const matchedAdRequests = Math.round(adRequests * 0.91);
      const pageViews = Math.round(impressions * 0.64);
      const ctr = impressions > 0 ? Number((clicks / impressions).toFixed(4)) : 0;
      const rpm =
        impressions > 0
          ? Number(((estimatedEarnings / impressions) * 1000).toFixed(2))
          : 0;

      rows.push({
        key: `adsense-demo:${metricDate}:${sourceID}`,
        provider: "adsense",
        date: metricDate,
        sourceType: "ad-unit",
        sourceID,
        sourceName: unit.name,
        pageViews,
        adRequests,
        matchedAdRequests,
        impressions,
        clicks,
        ctr,
        estimatedEarnings,
        rpm,
        currencyCode: "BRL",
        syncedAt,
        raw: {
          demo: true,
          DATE: metricDate,
          AD_UNIT_ID: sourceID,
          AD_UNIT_NAME: unit.name,
          PAGE_VIEWS: String(pageViews),
          AD_REQUESTS: String(adRequests),
          MATCHED_AD_REQUESTS: String(matchedAdRequests),
          IMPRESSIONS: String(impressions),
          CLICKS: String(clicks),
          IMPRESSIONS_CTR: String(ctr),
          ESTIMATED_EARNINGS: String(estimatedEarnings),
          IMPRESSIONS_RPM: String(rpm),
        },
      });
    }
  }

  return rows;
}
