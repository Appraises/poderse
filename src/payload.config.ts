import path from "path";
import { fileURLToPath } from "url";
import { buildConfig } from "payload";
import { sqliteAdapter } from "@payloadcms/db-sqlite";
import { lexicalEditor } from "@payloadcms/richtext-lexical";
import { en } from "@payloadcms/translations/languages/en";
import { pt } from "@payloadcms/translations/languages/pt";
import sharp from "sharp";
import { Articles } from "./collections/Articles";
import { Categories } from "./collections/Categories";
import { Columnists } from "./collections/Columnists";
import { Media } from "./collections/Media";
import { Users } from "./collections/Users";

const dirname = path.dirname(fileURLToPath(import.meta.url));

export default buildConfig({
  admin: {
    user: Users.slug,
    importMap: {
      baseDir: dirname,
    },
    meta: {
      titleSuffix: "— PoderSE Admin",
    },
  },
  collections: [Articles, Categories, Columnists, Media, Users],
  editor: lexicalEditor(),
  i18n: {
    fallbackLanguage: "pt",
    supportedLanguages: { pt, en },
  },
  secret: process.env.PAYLOAD_SECRET || "poderse-dev-secret",
  db: sqliteAdapter({
    client: {
      url: process.env.DATABASE_URI || "file:./poderse.db",
    },
  }),
  sharp,
  typescript: {
    outputFile: path.resolve(dirname, "payload-types.ts"),
  },
});
