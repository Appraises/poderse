import type { NextConfig } from "next";
import { withPayload } from "@payloadcms/next/withPayload";
import { withSentryConfig } from "@sentry/nextjs";

// Quando as mídias passam a vir de um storage externo (S3/R2), defina
// NEXT_PUBLIC_MEDIA_URL com a URL pública do bucket para liberar o otimizador
// de imagens do Next para esse domínio. Sem isso, mantém-se `unoptimized`,
// adequado aos placeholders SVG locais atuais.
const mediaUrl = process.env.NEXT_PUBLIC_MEDIA_URL;

// Cabeçalhos de segurança aplicados a todas as rotas. Um portal de notícias é
// alvo frequente de clickjacking (embutir a página em iframe para forjar
// cliques) e de injeção via conteúdo de terceiros.
// CSP deliberadamente parcial: cobre os vetores que independem de quais
// scripts a página carrega. `script-src` exigiria nonce por requisição e
// quebraria o admin do Payload e os embeds — fica como evolução, via
// middleware, quando houver orçamento para testar admin + analytics.
const contentSecurityPolicy = [
  // Clickjacking (sucessor do X-Frame-Options, respeitado por navegadores novos).
  "frame-ancestors 'self'",
  // Sem plugins legados (Flash/Java) — vetor clássico de execução.
  "object-src 'none'",
  // Impede injeção de <base> que reescreveria todas as URLs relativas.
  "base-uri 'self'",
  // Formulários só podem postar para o próprio site.
  "form-action 'self'",
].join("; ");

const securityHeaders = [
  { key: "Content-Security-Policy", value: contentSecurityPolicy },
  // Impede que o site seja embutido em iframe de outro domínio.
  { key: "X-Frame-Options", value: "SAMEORIGIN" },
  // Bloqueia MIME sniffing (arquivo enviado como imagem sendo lido como script).
  { key: "X-Content-Type-Options", value: "nosniff" },
  // Não vaza a URL completa (com query) para sites externos.
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  // O portal não usa câmera, microfone nem geolocalização.
  {
    key: "Permissions-Policy",
    value: "camera=(), microphone=(), geolocation=(), interest-cohort=()",
  },
  // Força HTTPS por 2 anos. Só tem efeito em resposta HTTPS, então é inofensivo
  // no localhost.
  {
    key: "Strict-Transport-Security",
    value: "max-age=63072000; includeSubDomains; preload",
  },
];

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
  async headers() {
    return [{ source: "/:path*", headers: securityHeaders }];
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

