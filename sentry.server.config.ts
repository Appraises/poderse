import * as Sentry from "@sentry/nextjs";

// Monitoramento do lado servidor. Inerte sem DSN (dev/local não reporta nada).
const dsn = process.env.SENTRY_DSN ?? process.env.NEXT_PUBLIC_SENTRY_DSN;

if (dsn) {
  Sentry.init({
    dsn,
    environment: process.env.NODE_ENV,
    tracesSampleRate: Number(process.env.SENTRY_TRACES_SAMPLE_RATE ?? 0.1),
    enabled: process.env.NODE_ENV === "production",
  });
}
