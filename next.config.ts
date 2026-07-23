import type { NextConfig } from "next";
import { withPayload } from "@payloadcms/next/withPayload";
import { withSentryConfig } from "@sentry/nextjs";

// Quando as mídias passam a vir de um storage externo (S3/R2), defina
// NEXT_PUBLIC_MEDIA_URL com a URL pública do bucket para liberar o otimizador
// de imagens do Next para esse domínio. Sem isso, mantém-se `unoptimized`,
// adequado aos placeholders SVG locais atuais.
const mediaUrl = process.env.NEXT_PUBLIC_MEDIA_URL;

const nextConfig: NextConfig = {
  images: mediaUrl
    ? {
        remotePatterns: [
          {
            protocol: new URL(mediaUrl).protocol.replace(
              ":",
              ""
            ) as "http" | "https",
            hostname: new URL(mediaUrl).hostname,
          },
        ],
      }
    : {
        unoptimized: true,
      },
};

// withSentryConfig é seguro sem credenciais: o upload de sourcemaps só ocorre
// quando SENTRY_AUTH_TOKEN/org/project estão definidos (produção).
export default withSentryConfig(withPayload(nextConfig), {
  org: process.env.SENTRY_ORG,
  project: process.env.SENTRY_PROJECT,
  authToken: process.env.SENTRY_AUTH_TOKEN,
  silent: !process.env.CI,
  telemetry: false,
});

