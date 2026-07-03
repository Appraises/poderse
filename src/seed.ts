/**
 * Popula o banco com o conteúdo de demonstração de src/data/*.
 * Uso: npm run seed  (aborta se já houver matérias)
 */
import path from "path";
import { fileURLToPath } from "url";
import config from "@payload-config";
import { getPayload } from "payload";
import { articles } from "./data/articles";
import { categories } from "./data/categories";
import { columnists } from "./data/columnists";

const dirname = path.dirname(fileURLToPath(import.meta.url));

const MANCHETE_SLUG = "pesquisa-empate-tecnico-governo-sergipe";

const MAIS_LIDAS_SLUGS = [
  "jantar-aracaju-aproximacao-grupos-rivais-interior",
  "pesquisa-empate-tecnico-governo-sergipe",
  "governador-sanciona-tarifa-zero-domingos",
  "tce-prazo-30-dias-prefeituras-gastos-shows",
  "senadora-confirma-pre-candidatura-governo",
];

/** Converte parágrafos de texto puro no JSON mínimo do Lexical. */
function toLexical(paragraphs: string[]) {
  return {
    root: {
      type: "root" as const,
      format: "" as const,
      indent: 0,
      version: 1,
      direction: "ltr" as const,
      children: paragraphs.map((text) => ({
        type: "paragraph",
        format: "" as const,
        indent: 0,
        version: 1,
        direction: "ltr" as const,
        textFormat: 0,
        children: [
          {
            type: "text",
            text,
            format: 0,
            style: "",
            mode: "normal" as const,
            detail: 0,
            version: 1,
          },
        ],
      })),
    },
  };
}

async function run() {
  const payload = await getPayload({ config });

  const existing = await payload.count({ collection: "articles" });
  if (existing.totalDocs > 0) {
    console.log(
      `Seed abortado: já existem ${existing.totalDocs} matérias no banco.`
    );
    process.exit(0);
  }

  // Usuário admin
  const users = await payload.count({ collection: "users" });
  const adminEmail = process.env.SEED_ADMIN_EMAIL ?? "admin@poderse.com.br";
  if (users.totalDocs === 0) {
    await payload.create({
      collection: "users",
      data: {
        email: adminEmail,
        password: process.env.SEED_ADMIN_PASSWORD ?? "poderse123",
        name: "Admin PoderSE",
      },
    });
    console.log(`Usuário admin criado: ${adminEmail}`);
  }

  // Editorias
  const categoryIds: Record<string, number> = {};
  for (const [i, c] of categories.entries()) {
    const doc = await payload.create({
      collection: "categories",
      data: { name: c.name, slug: c.slug, order: i },
    });
    categoryIds[c.slug] = doc.id;
  }
  console.log(`${categories.length} editorias criadas`);

  // Matérias (com upload da imagem)
  const articleIds: Record<string, number> = {};
  let mediaCount = 0;
  for (const a of articles) {
    const fileName = path.basename(a.image.src);
    const media = await payload.create({
      collection: "media",
      data: {
        alt: a.image.alt,
        caption: a.image.caption,
        credit: a.image.credit,
      },
      filePath: path.resolve(dirname, "../public/images", fileName),
    });
    mediaCount++;

    const doc = await payload.create({
      collection: "articles",
      data: {
        title: a.title,
        slug: a.slug,
        subtitle: a.subtitle,
        category: categoryIds[a.categorySlug],
        author: a.author,
        publishedAt: a.publishedAt,
        image: media.id,
        body: toLexical(a.body),
        tags: a.tags.map((tag) => ({ tag })),
        manchete: a.slug === MANCHETE_SLUG,
        maisLida: MAIS_LIDAS_SLUGS.includes(a.slug),
      },
    });
    articleIds[a.slug] = doc.id;
  }
  console.log(`${articles.length} matérias e ${mediaCount} mídias criadas`);

  // Colunistas
  for (const c of columnists) {
    await payload.create({
      collection: "columnists",
      data: {
        name: c.name,
        slug: c.slug,
        role: c.role,
        initials: c.initials,
        avatarClass: c.avatarClass as
          | "bg-brand"
          | "bg-neutral-800"
          | "bg-amber-700"
          | "bg-emerald-800",
        latestTitle: c.latestTitle,
        latestArticle: c.latestSlug ? articleIds[c.latestSlug] : undefined,
      },
    });
  }
  console.log(`${columnists.length} colunistas criados`);

  console.log("Seed concluído.");
  process.exit(0);
}

run().catch((err) => {
  console.error("Seed falhou:", err);
  process.exit(1);
});
