import type { Payload, ServerProps } from "payload";
import type { GoogleAdMetric } from "@/payload-types";

type Summary = {
  impressions: number;
  clicks: number;
  earnings: number;
  adRequests: number;
  matchedAdRequests: number;
  currency: string;
};

function dateOnly(date: Date): string {
  return date.toISOString().slice(0, 10);
}

function dateDaysAgo(days: number): string {
  const date = new Date();
  date.setDate(date.getDate() - days);
  return dateOnly(date);
}

function asNumber(value: number | null | undefined): number {
  return typeof value === "number" && Number.isFinite(value) ? value : 0;
}

function sumMetrics(docs: GoogleAdMetric[]): Summary {
  return docs.reduce(
    (summary, doc) => ({
      impressions: summary.impressions + asNumber(doc.impressions),
      clicks: summary.clicks + asNumber(doc.clicks),
      earnings: summary.earnings + asNumber(doc.estimatedEarnings),
      adRequests: summary.adRequests + asNumber(doc.adRequests),
      matchedAdRequests:
        summary.matchedAdRequests + asNumber(doc.matchedAdRequests),
      currency: doc.currencyCode || summary.currency,
    }),
    {
      impressions: 0,
      clicks: 0,
      earnings: 0,
      adRequests: 0,
      matchedAdRequests: 0,
      currency: "BRL",
    }
  );
}

function formatNumber(value: number) {
  return new Intl.NumberFormat("pt-BR").format(value);
}

function formatCurrency(value: number, currency: string) {
  return new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency,
  }).format(value);
}

function formatPercent(value: number) {
  return new Intl.NumberFormat("pt-BR", {
    maximumFractionDigits: 2,
    style: "percent",
  }).format(value);
}

function formatDateTime(value?: string | null) {
  if (!value) return "sem sync";
  return new Intl.DateTimeFormat("pt-BR", {
    dateStyle: "short",
    timeStyle: "short",
  }).format(new Date(value));
}

async function getRecentMetrics(payload: Payload) {
  const result = await payload.find({
    collection: "google-ad-metrics",
    depth: 0,
    limit: 1000,
    overrideAccess: true,
    sort: "-date",
    where: { date: { greater_than_equal: dateDaysAgo(30) } },
  });
  return result.docs;
}

function topSource(docs: GoogleAdMetric[]) {
  const totals = new Map<string, Summary & { name: string }>();
  for (const doc of docs) {
    const key = doc.sourceID || doc.sourceName || "google";
    const current =
      totals.get(key) ??
      ({
        name: doc.sourceName || key,
        impressions: 0,
        clicks: 0,
        earnings: 0,
        adRequests: 0,
        matchedAdRequests: 0,
        currency: doc.currencyCode || "BRL",
      } satisfies Summary & { name: string });

    current.impressions += asNumber(doc.impressions);
    current.clicks += asNumber(doc.clicks);
    current.earnings += asNumber(doc.estimatedEarnings);
    current.adRequests += asNumber(doc.adRequests);
    current.matchedAdRequests += asNumber(doc.matchedAdRequests);
    current.currency = doc.currencyCode || current.currency;
    totals.set(key, current);
  }

  return [...totals.values()].sort((a, b) => b.earnings - a.earnings)[0];
}

export default async function GoogleAdMetricsSummary({ payload }: ServerProps) {
  let docs: GoogleAdMetric[] = [];
  try {
    docs = await getRecentMetrics(payload);
  } catch {
    docs = [];
  }

  const sevenDayDocs = docs.filter((doc) => doc.date >= dateDaysAgo(7));
  const sevenDays = sumMetrics(sevenDayDocs);
  const thirtyDays = sumMetrics(docs);
  const ctr =
    sevenDays.impressions > 0 ? sevenDays.clicks / sevenDays.impressions : 0;
  const rpm =
    sevenDays.impressions > 0
      ? (sevenDays.earnings / sevenDays.impressions) * 1000
      : 0;
  const fillRate =
    sevenDays.adRequests > 0
      ? sevenDays.matchedAdRequests / sevenDays.adRequests
      : 0;
  const latestSync = docs
    .map((doc) => doc.syncedAt)
    .filter(Boolean)
    .sort()
    .at(-1);
  const bestSource = topSource(sevenDayDocs);

  const cards = [
    {
      label: "Receita estimada",
      value: formatCurrency(sevenDays.earnings, sevenDays.currency),
      detail: "últimos 7 dias",
    },
    {
      label: "Impressões",
      value: formatNumber(sevenDays.impressions),
      detail: `${formatNumber(thirtyDays.impressions)} em 30 dias`,
    },
    {
      label: "Cliques",
      value: formatNumber(sevenDays.clicks),
      detail: `CTR ${formatPercent(ctr)}`,
    },
    {
      label: "RPM/eCPM",
      value: formatCurrency(rpm, sevenDays.currency),
      detail: "por mil impressões",
    },
    {
      label: "Fill rate",
      value: formatPercent(fillRate),
      detail: `${formatNumber(sevenDays.matchedAdRequests)} requests preenchidos`,
    },
    {
      label: "Melhor posição",
      value: bestSource?.name ?? "sem dados",
      detail: bestSource
        ? formatCurrency(bestSource.earnings, bestSource.currency)
        : "rode a sincronização",
    },
  ];

  return (
    <section className="pse-google-metrics" aria-label="Resumo Google Ads">
      <div className="pse-google-metrics__header">
        <div>
          <p className="pse-dashboard__eyebrow">Resumo Google</p>
          <h2>Métricas de publicidade</h2>
        </div>
        <span>Último sync: {formatDateTime(latestSync)}</span>
      </div>

      <div className="pse-google-metrics__grid">
        {cards.map((card) => (
          <article className="pse-google-metrics__card" key={card.label}>
            <span>{card.label}</span>
            <strong>{card.value}</strong>
            <small>{card.detail}</small>
          </article>
        ))}
      </div>
    </section>
  );
}
