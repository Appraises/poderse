import path from "path";
import { fileURLToPath } from "url";
import { buildConfig, type Plugin } from "payload";
import { sqliteAdapter } from "@payloadcms/db-sqlite";
import { lexicalEditor } from "@payloadcms/richtext-lexical";
import { nodemailerAdapter } from "@payloadcms/email-nodemailer";
import { s3Storage } from "@payloadcms/storage-s3";
import { en } from "@payloadcms/translations/languages/en";
import { pt } from "@payloadcms/translations/languages/pt";
import sharp from "sharp";
import { AdCampaigns } from "./collections/AdCampaigns";
import { AdMetrics } from "./collections/AdMetrics";
import { Articles } from "./collections/Articles";
import { ArticleViews } from "./collections/ArticleViews";
import { Authors } from "./collections/Authors";
import { BreakingNews } from "./collections/BreakingNews";
import { Categories } from "./collections/Categories";
import { GoogleAdMetrics } from "./collections/GoogleAdMetrics";
import { Media } from "./collections/Media";
import { NewsletterCampaigns } from "./collections/NewsletterCampaigns";
import { NewsletterDeliveries } from "./collections/NewsletterDeliveries";
import { Subscribers } from "./collections/Subscribers";
import { Users } from "./collections/Users";
import { Homepage } from "./globals/Homepage";
import { Settings } from "./globals/Settings";

const dirname = path.dirname(fileURLToPath(import.meta.url));
const isProduction = process.env.NODE_ENV === "production";

// O segredo assina os tokens de sessão do admin. Um fallback fixo em produção
// permitiria a qualquer um forjar sessões — por isso falhamos duro se faltar.
const secret = process.env.PAYLOAD_SECRET;
if (!secret && isProduction) {
  throw new Error(
    "PAYLOAD_SECRET é obrigatório em produção. Defina-o nas variáveis de ambiente."
  );
}

// E-mail: só ativa quando há SMTP configurado. Sem isso, o Payload escreve os
// e-mails no console (ok em dev), mas recuperação de senha não sai de verdade.
const email = process.env.SMTP_HOST
  ? nodemailerAdapter({
      defaultFromAddress:
        process.env.EMAIL_FROM ?? "nao-responder@poderse.com.br",
      defaultFromName: process.env.EMAIL_FROM_NAME ?? "PoderSE",
      transportOptions: {
        host: process.env.SMTP_HOST,
        port: Number(process.env.SMTP_PORT ?? 587),
        secure: process.env.SMTP_SECURE === "true",
        auth:
          process.env.SMTP_USER && process.env.SMTP_PASS
            ? {
                user: process.env.SMTP_USER,
                pass: process.env.SMTP_PASS,
              }
            : undefined,
      },
    })
  : undefined;

// Storage: em disco local por padrão (dev). Quando S3_BUCKET está definido,
// as mídias vão para um bucket S3/R2/compatível — obrigatório em hosts
// efêmeros (Vercel/containers), onde o filesystem não persiste.
const plugins: Plugin[] = [];
if (process.env.S3_BUCKET) {
  plugins.push(
    s3Storage({
      collections: { media: true },
      bucket: process.env.S3_BUCKET,
      config: {
        endpoint: process.env.S3_ENDPOINT,
        region: process.env.S3_REGION ?? "auto",
        forcePathStyle: process.env.S3_FORCE_PATH_STYLE === "true",
        credentials: {
          accessKeyId: process.env.S3_ACCESS_KEY_ID ?? "",
          secretAccessKey: process.env.S3_SECRET_ACCESS_KEY ?? "",
        },
      },
    })
  );
}

export default buildConfig({
  admin: {
    user: Users.slug,
    importMap: {
      baseDir: dirname,
    },
    meta: {
      titleSuffix: "— PoderSE Admin",
    },
    components: {
      graphics: {
        Logo: "/components/admin/Logo",
        Icon: "/components/admin/Icon",
      },
      views: {
        dashboard: {
          Component: "/components/admin/Dashboard",
        },
      },
    },
  },
  collections: [
    AdCampaigns,
    AdMetrics,
    Articles,
    ArticleViews,
    Authors,
    BreakingNews,
    Categories,
    GoogleAdMetrics,
    Media,
    NewsletterCampaigns,
    NewsletterDeliveries,
    Subscribers,
    Users,
  ],
  globals: [Homepage, Settings],
  editor: lexicalEditor(),
  i18n: {
    fallbackLanguage: "pt",
    supportedLanguages: { pt, en },
  },
  secret: secret ?? "poderse-dev-secret",
  db: sqliteAdapter({
    client: {
      url: process.env.DATABASE_URI || "file:./poderse.db",
      // Turso/libSQL remoto usa authToken; SQLite local (file:) ignora.
      authToken: process.env.DATABASE_AUTH_TOKEN,
    },
  }),
  email,
  plugins,
  sharp,
  typescript: {
    outputFile: path.resolve(dirname, "payload-types.ts"),
  },
});
