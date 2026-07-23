export const ADSENSE_REPORT_DIMENSIONS = [
  "DATE",
  "AD_UNIT_ID",
  "AD_UNIT_NAME",
] as const;

export const ADSENSE_REPORT_METRICS = [
  "PAGE_VIEWS",
  "AD_REQUESTS",
  "MATCHED_AD_REQUESTS",
  "IMPRESSIONS",
  "CLICKS",
  "IMPRESSIONS_CTR",
  "ESTIMATED_EARNINGS",
  "IMPRESSIONS_RPM",
] as const;

export type GoogleAdMetricsProvider = "adsense" | "ad-manager" | "google-ads";

export interface GoogleAdMetricRow {
  key: string;
  provider: GoogleAdMetricsProvider;
  date: string;
  sourceType: "account" | "site" | "ad-unit" | "campaign" | "line-item";
  sourceID?: string;
  sourceName?: string;
  pageViews: number;
  adRequests: number;
  matchedAdRequests: number;
  impressions: number;
  clicks: number;
  ctr: number;
  estimatedEarnings: number;
  rpm: number;
  currencyCode: string;
  syncedAt: string;
  raw: Record<string, unknown>;
}

export interface GoogleAdMetricSyncRange {
  startDate: string;
  endDate: string;
}

interface GoogleAdMetricSyncRangeInput {
  startDate?: string;
  endDate?: string;
  lookbackDays?: number;
  now?: Date;
}

interface EnvLike {
  [key: string]: string | undefined;
}

export interface AdSenseMetricsConfig {
  provider: "adsense";
  account: string;
  clientID: string;
  clientSecret: string;
  refreshToken: string;
  currencyCode: string;
}

interface OAuthTokenResponse {
  access_token?: string;
  expires_in?: number;
  token_type?: string;
}

interface GoogleErrorResponse {
  error?: string | { message?: string };
  error_description?: string;
}

interface AdSenseReportHeader {
  name: string;
  type?: string;
  currencyCode?: string;
}

interface AdSenseReportCell {
  value?: string;
}

interface AdSenseReportRow {
  cells?: AdSenseReportCell[];
}

export interface AdSenseReportResult {
  headers?: AdSenseReportHeader[];
  rows?: AdSenseReportRow[];
  warnings?: string[];
  totalMatchedRows?: string;
}

export class GoogleAdMetricsConfigError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "GoogleAdMetricsConfigError";
  }
}

function readNumber(value: string | undefined): number {
  if (!value) return 0;
  const parsed = Number(value.replace(",", "."));
  return Number.isFinite(parsed) ? parsed : 0;
}

function dateFromDateOnly(value: string): Date {
  const [year, month, day] = value.split("-").map(Number);
  return new Date(Date.UTC(year, month - 1, day));
}

function dateOnly(date: Date): string {
  return date.toISOString().slice(0, 10);
}

function addDays(value: string, days: number): string {
  const date = dateFromDateOnly(value);
  date.setUTCDate(date.getUTCDate() + days);
  return dateOnly(date);
}

function assertDateOnly(value: string, label: string): string {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    throw new GoogleAdMetricsConfigError(
      `${label} deve estar no formato YYYY-MM-DD.`
    );
  }
  if (dateOnly(dateFromDateOnly(value)) !== value) {
    throw new GoogleAdMetricsConfigError(`${label} não é uma data válida.`);
  }
  return value;
}

function dateParts(value: string) {
  const [year, month, day] = value.split("-");
  return { year, month, day };
}

function normaliseProvider(value: string | undefined): string {
  return (value ?? "disabled").trim().toLowerCase();
}

export function normalizeAdSenseAccount(value: string): string {
  const trimmed = value.trim();
  if (trimmed.startsWith("accounts/")) return trimmed;
  if (trimmed.startsWith("pub-")) return `accounts/${trimmed}`;
  if (/^\d+$/.test(trimmed)) return `accounts/pub-${trimmed}`;
  return trimmed;
}

export function resolveGoogleAdMetricsRange(
  input: GoogleAdMetricSyncRangeInput = {}
): GoogleAdMetricSyncRange {
  if (input.startDate || input.endDate) {
    const startDate = assertDateOnly(
      input.startDate ?? input.endDate ?? "",
      "startDate"
    );
    const endDate = assertDateOnly(
      input.endDate ?? input.startDate ?? "",
      "endDate"
    );
    if (startDate > endDate) {
      throw new GoogleAdMetricsConfigError(
        "startDate deve ser anterior ou igual a endDate."
      );
    }
    return { startDate, endDate };
  }

  const rawLookbackDays = input.lookbackDays ?? 7;
  const requestedDays = Number.isFinite(rawLookbackDays)
    ? Math.trunc(rawLookbackDays)
    : 7;
  const lookbackDays = Math.min(Math.max(requestedDays, 1), 90);
  const now = input.now ?? new Date();
  const yesterday = new Date(
    Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() - 1)
  );
  const endDate = dateOnly(yesterday);
  const startDate = addDays(endDate, -(lookbackDays - 1));
  return { startDate, endDate };
}

export function loadAdSenseMetricsConfig(
  env: EnvLike = process.env
): AdSenseMetricsConfig {
  const provider = normaliseProvider(env.GOOGLE_AD_METRICS_PROVIDER);
  if (provider === "disabled" || provider === "off" || provider === "") {
    throw new GoogleAdMetricsConfigError(
      "GOOGLE_AD_METRICS_PROVIDER está desativado."
    );
  }
  if (provider !== "adsense") {
    throw new GoogleAdMetricsConfigError(
      `GOOGLE_AD_METRICS_PROVIDER=${provider} ainda não tem sincronizador implementado. Use adsense.`
    );
  }

  const account = env.GOOGLE_ADSENSE_ACCOUNT ?? env.GOOGLE_ADSENSE_ACCOUNT_ID;
  const required = {
    GOOGLE_ADSENSE_ACCOUNT: account,
    GOOGLE_ADS_CLIENT_ID: env.GOOGLE_ADS_CLIENT_ID,
    GOOGLE_ADS_CLIENT_SECRET: env.GOOGLE_ADS_CLIENT_SECRET,
    GOOGLE_ADS_REFRESH_TOKEN: env.GOOGLE_ADS_REFRESH_TOKEN,
  };
  const missing = Object.entries(required)
    .filter(([, value]) => !value)
    .map(([key]) => key);

  if (missing.length > 0) {
    throw new GoogleAdMetricsConfigError(
      `Faltam variáveis para métricas Google: ${missing.join(", ")}.`
    );
  }

  return {
    provider: "adsense",
    account: normalizeAdSenseAccount(account ?? ""),
    clientID: env.GOOGLE_ADS_CLIENT_ID ?? "",
    clientSecret: env.GOOGLE_ADS_CLIENT_SECRET ?? "",
    refreshToken: env.GOOGLE_ADS_REFRESH_TOKEN ?? "",
    currencyCode: env.GOOGLE_AD_METRICS_CURRENCY ?? "BRL",
  };
}

export function buildAdSenseReportURL(
  config: Pick<AdSenseMetricsConfig, "account" | "currencyCode">,
  range: GoogleAdMetricSyncRange
): URL {
  const url = new URL(
    `https://adsense.googleapis.com/v2/${config.account}/reports:generate`
  );
  const start = dateParts(range.startDate);
  const end = dateParts(range.endDate);

  for (const dimension of ADSENSE_REPORT_DIMENSIONS) {
    url.searchParams.append("dimensions", dimension);
  }
  for (const metric of ADSENSE_REPORT_METRICS) {
    url.searchParams.append("metrics", metric);
  }
  url.searchParams.set("dateRange", "CUSTOM");
  url.searchParams.set("startDate.year", start.year);
  url.searchParams.set("startDate.month", start.month);
  url.searchParams.set("startDate.day", start.day);
  url.searchParams.set("endDate.year", end.year);
  url.searchParams.set("endDate.month", end.month);
  url.searchParams.set("endDate.day", end.day);
  url.searchParams.set("currencyCode", config.currencyCode);
  url.searchParams.set("reportingTimeZone", "ACCOUNT_TIME_ZONE");
  url.searchParams.set("limit", "100000");
  return url;
}

async function parseGoogleError(response: Response): Promise<string> {
  try {
    const body = (await response.json()) as GoogleErrorResponse;
    if (typeof body.error === "object" && body.error?.message) {
      return body.error.message;
    }
    if (typeof body.error === "string") return body.error;
    if (body.error_description) return body.error_description;
  } catch {
    // Fall through to text.
  }
  try {
    return await response.text();
  } catch {
    return response.statusText;
  }
}

async function getGoogleOAuthAccessToken(
  config: AdSenseMetricsConfig
): Promise<string> {
  const response = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      grant_type: "refresh_token",
      client_id: config.clientID,
      client_secret: config.clientSecret,
      refresh_token: config.refreshToken,
    }),
    cache: "no-store",
  });

  if (!response.ok) {
    throw new Error(`Falha no OAuth Google: ${await parseGoogleError(response)}`);
  }

  const token = (await response.json()) as OAuthTokenResponse;
  if (!token.access_token) {
    throw new Error("OAuth Google não retornou access_token.");
  }
  return token.access_token;
}

export async function fetchAdSenseReport(
  config: AdSenseMetricsConfig,
  range: GoogleAdMetricSyncRange
): Promise<AdSenseReportResult> {
  const token = await getGoogleOAuthAccessToken(config);
  const response = await fetch(buildAdSenseReportURL(config, range), {
    headers: { Authorization: `Bearer ${token}` },
    cache: "no-store",
  });

  if (!response.ok) {
    throw new Error(
      `Falha ao buscar relatório AdSense: ${await parseGoogleError(response)}`
    );
  }

  return (await response.json()) as AdSenseReportResult;
}

export function mapAdSenseReportRows(
  report: AdSenseReportResult,
  syncedAt = new Date().toISOString()
): GoogleAdMetricRow[] {
  const headers = report.headers ?? [];
  const currencyCode =
    headers.find((header) => header.name === "ESTIMATED_EARNINGS")
      ?.currencyCode ?? "BRL";

  return (report.rows ?? []).flatMap((row) => {
    const cells = row.cells ?? [];
    const byHeader = Object.fromEntries(
      headers.map((header, index) => [header.name, cells[index]?.value ?? ""])
    );
    const date = byHeader.DATE;
    if (!date) return [];

    const sourceID = byHeader.AD_UNIT_ID || "account";
    const sourceName = byHeader.AD_UNIT_NAME || sourceID || "AdSense";

    return [
      {
        key: `adsense:${date}:${sourceID}`,
        provider: "adsense",
        date,
        sourceType: byHeader.AD_UNIT_ID ? "ad-unit" : "account",
        sourceID,
        sourceName,
        pageViews: readNumber(byHeader.PAGE_VIEWS),
        adRequests: readNumber(byHeader.AD_REQUESTS),
        matchedAdRequests: readNumber(byHeader.MATCHED_AD_REQUESTS),
        impressions: readNumber(byHeader.IMPRESSIONS),
        clicks: readNumber(byHeader.CLICKS),
        ctr: readNumber(byHeader.IMPRESSIONS_CTR),
        estimatedEarnings: readNumber(byHeader.ESTIMATED_EARNINGS),
        rpm: readNumber(byHeader.IMPRESSIONS_RPM),
        currencyCode,
        syncedAt,
        raw: byHeader,
      },
    ];
  });
}
