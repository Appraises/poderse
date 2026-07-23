import { createClient } from "@libsql/client";
import { createDemoGoogleAdMetrics } from "./data/googleAdMetrics";

const DATABASE_URI = process.env.DATABASE_URI || "file:./poderse.db";

async function ensureGoogleAdMetricsTable(client: ReturnType<typeof createClient>) {
  await client.execute(`
    CREATE TABLE IF NOT EXISTS google_ad_metrics (
      id integer PRIMARY KEY NOT NULL,
      key text NOT NULL,
      provider text DEFAULT 'adsense' NOT NULL,
      date text NOT NULL,
      source_type text DEFAULT 'ad-unit' NOT NULL,
      source_i_d text,
      source_name text,
      page_views numeric DEFAULT 0,
      ad_requests numeric DEFAULT 0,
      matched_ad_requests numeric DEFAULT 0,
      impressions numeric DEFAULT 0,
      clicks numeric DEFAULT 0,
      ctr numeric DEFAULT 0,
      estimated_earnings numeric DEFAULT 0,
      rpm numeric DEFAULT 0,
      currency_code text DEFAULT 'BRL',
      synced_at text NOT NULL,
      raw text,
      updated_at text DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')) NOT NULL,
      created_at text DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')) NOT NULL
    );
  `);

  const indexes = [
    "CREATE UNIQUE INDEX IF NOT EXISTS google_ad_metrics_key_idx ON google_ad_metrics (key);",
    "CREATE INDEX IF NOT EXISTS google_ad_metrics_date_idx ON google_ad_metrics (date);",
    "CREATE INDEX IF NOT EXISTS google_ad_metrics_source_i_d_idx ON google_ad_metrics (source_i_d);",
    "CREATE INDEX IF NOT EXISTS google_ad_metrics_impressions_idx ON google_ad_metrics (impressions);",
    "CREATE INDEX IF NOT EXISTS google_ad_metrics_clicks_idx ON google_ad_metrics (clicks);",
    "CREATE INDEX IF NOT EXISTS google_ad_metrics_updated_at_idx ON google_ad_metrics (updated_at);",
    "CREATE INDEX IF NOT EXISTS google_ad_metrics_created_at_idx ON google_ad_metrics (created_at);",
  ];

  for (const statement of indexes) {
    await client.execute(statement);
  }
}

async function run() {
  const client = createClient({
    url: DATABASE_URI,
    authToken: process.env.DATABASE_AUTH_TOKEN,
  });
  const rows = createDemoGoogleAdMetrics();
  let changed = 0;

  await ensureGoogleAdMetricsTable(client);

  for (const row of rows) {
    await client.execute({
      sql: `
        INSERT INTO google_ad_metrics (
          key,
          provider,
          date,
          source_type,
          source_i_d,
          source_name,
          page_views,
          ad_requests,
          matched_ad_requests,
          impressions,
          clicks,
          ctr,
          estimated_earnings,
          rpm,
          currency_code,
          synced_at,
          raw,
          updated_at,
          created_at
        )
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        ON CONFLICT(key) DO UPDATE SET
          provider = excluded.provider,
          date = excluded.date,
          source_type = excluded.source_type,
          source_i_d = excluded.source_i_d,
          source_name = excluded.source_name,
          page_views = excluded.page_views,
          ad_requests = excluded.ad_requests,
          matched_ad_requests = excluded.matched_ad_requests,
          impressions = excluded.impressions,
          clicks = excluded.clicks,
          ctr = excluded.ctr,
          estimated_earnings = excluded.estimated_earnings,
          rpm = excluded.rpm,
          currency_code = excluded.currency_code,
          synced_at = excluded.synced_at,
          raw = excluded.raw,
          updated_at = excluded.updated_at;
      `,
      args: [
        row.key,
        row.provider,
        row.date,
        row.sourceType,
        row.sourceID ?? null,
        row.sourceName ?? null,
        row.pageViews,
        row.adRequests,
        row.matchedAdRequests,
        row.impressions,
        row.clicks,
        row.ctr,
        row.estimatedEarnings,
        row.rpm,
        row.currencyCode,
        row.syncedAt,
        JSON.stringify(row.raw),
        row.syncedAt,
        row.syncedAt,
      ],
    });
    changed += 1;
  }

  const count = await client.execute(
    "SELECT COUNT(*) as total FROM google_ad_metrics;"
  );
  console.log(
    `${changed} métricas Google de demonstração gravadas em ${DATABASE_URI}. ` +
      `Total atual: ${String(count.rows[0]?.total ?? 0)}.`
  );
}

run().catch((error) => {
  console.error("Seed de métricas Google falhou:", error);
  process.exit(1);
});
