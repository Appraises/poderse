import { describe, expect, it } from "vitest";
import {
  buildAdSenseReportURL,
  mapAdSenseReportRows,
  normalizeAdSenseAccount,
  resolveGoogleAdMetricsRange,
  type AdSenseReportResult,
} from "./googleAdMetrics";

describe("normalizeAdSenseAccount", () => {
  it("aceita formatos comuns da conta AdSense", () => {
    expect(normalizeAdSenseAccount("1234567890")).toBe("accounts/pub-1234567890");
    expect(normalizeAdSenseAccount("pub-1234567890")).toBe(
      "accounts/pub-1234567890"
    );
    expect(normalizeAdSenseAccount("accounts/pub-1234567890")).toBe(
      "accounts/pub-1234567890"
    );
  });
});

describe("resolveGoogleAdMetricsRange", () => {
  it("usa dias completos ate ontem por padrao", () => {
    expect(
      resolveGoogleAdMetricsRange({
        lookbackDays: 3,
        now: new Date("2026-07-22T12:00:00.000Z"),
      })
    ).toEqual({ startDate: "2026-07-19", endDate: "2026-07-21" });
  });

  it("aceita periodo manual", () => {
    expect(
      resolveGoogleAdMetricsRange({
        startDate: "2026-07-01",
        endDate: "2026-07-10",
      })
    ).toEqual({ startDate: "2026-07-01", endDate: "2026-07-10" });
  });

  it("cai para 7 dias quando o lookback e invalido", () => {
    expect(
      resolveGoogleAdMetricsRange({
        lookbackDays: Number.NaN,
        now: new Date("2026-07-22T12:00:00.000Z"),
      })
    ).toEqual({ startDate: "2026-07-15", endDate: "2026-07-21" });
  });
});

describe("buildAdSenseReportURL", () => {
  it("monta a chamada de reports:generate com dimensoes e metricas", () => {
    const url = buildAdSenseReportURL(
      { account: "accounts/pub-123", currencyCode: "BRL" },
      { startDate: "2026-07-01", endDate: "2026-07-02" }
    );

    expect(url.origin).toBe("https://adsense.googleapis.com");
    expect(url.pathname).toBe("/v2/accounts/pub-123/reports:generate");
    expect(url.searchParams.getAll("dimensions")).toContain("DATE");
    expect(url.searchParams.getAll("metrics")).toContain("ESTIMATED_EARNINGS");
    expect(url.searchParams.get("startDate.day")).toBe("01");
    expect(url.searchParams.get("endDate.day")).toBe("02");
  });
});

describe("mapAdSenseReportRows", () => {
  it("converte linhas do relatorio em documentos do Payload", () => {
    const report: AdSenseReportResult = {
      headers: [
        { name: "DATE", type: "DIMENSION" },
        { name: "AD_UNIT_ID", type: "DIMENSION" },
        { name: "AD_UNIT_NAME", type: "DIMENSION" },
        { name: "PAGE_VIEWS", type: "METRIC_TALLY" },
        { name: "AD_REQUESTS", type: "METRIC_TALLY" },
        { name: "MATCHED_AD_REQUESTS", type: "METRIC_TALLY" },
        { name: "IMPRESSIONS", type: "METRIC_TALLY" },
        { name: "CLICKS", type: "METRIC_TALLY" },
        { name: "IMPRESSIONS_CTR", type: "METRIC_RATIO" },
        {
          name: "ESTIMATED_EARNINGS",
          type: "METRIC_CURRENCY",
          currencyCode: "BRL",
        },
        { name: "IMPRESSIONS_RPM", type: "METRIC_CURRENCY" },
      ],
      rows: [
        {
          cells: [
            { value: "2026-07-21" },
            { value: "ca-pub-1:slot-home" },
            { value: "Home leaderboard" },
            { value: "1000" },
            { value: "900" },
            { value: "850" },
            { value: "800" },
            { value: "16" },
            { value: "0.02" },
            { value: "32.5" },
            { value: "40.625" },
          ],
        },
      ],
    };

    expect(mapAdSenseReportRows(report, "2026-07-22T00:00:00.000Z")).toEqual([
      {
        key: "adsense:2026-07-21:ca-pub-1:slot-home",
        provider: "adsense",
        date: "2026-07-21",
        sourceType: "ad-unit",
        sourceID: "ca-pub-1:slot-home",
        sourceName: "Home leaderboard",
        pageViews: 1000,
        adRequests: 900,
        matchedAdRequests: 850,
        impressions: 800,
        clicks: 16,
        ctr: 0.02,
        estimatedEarnings: 32.5,
        rpm: 40.625,
        currencyCode: "BRL",
        syncedAt: "2026-07-22T00:00:00.000Z",
        raw: {
          DATE: "2026-07-21",
          AD_UNIT_ID: "ca-pub-1:slot-home",
          AD_UNIT_NAME: "Home leaderboard",
          PAGE_VIEWS: "1000",
          AD_REQUESTS: "900",
          MATCHED_AD_REQUESTS: "850",
          IMPRESSIONS: "800",
          CLICKS: "16",
          IMPRESSIONS_CTR: "0.02",
          ESTIMATED_EARNINGS: "32.5",
          IMPRESSIONS_RPM: "40.625",
        },
      },
    ]);
  });
});
