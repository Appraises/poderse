/**
 * Popula o banco com o conteúdo de demonstração de src/data/*.
 * Uso: npm run seed  (aborta se já houver matérias)
 */
import path from "path";
import { fileURLToPath } from "url";
import config from "@payload-config";
import { getPayload } from "payload";
import { articles } from "./data/articles";
import { authors } from "./data/authors";
import { categories } from "./data/categories";
import { createDemoGoogleAdMetrics } from "./data/googleAdMetrics";
import { upsertGoogleAdMetricRows } from "./lib/googleAdMetricsSync";

const dirname = path.dirname(fileURLToPath(import.meta.url));

const MANCHETE_SLUG = "pesquisa-empate-tecnico-governo-sergipe";

const MAIS_LIDAS_SLUGS = [
  "jantar-aracaju-aproximacao-grupos-rivais-interior",
  "pesquisa-empate-tecnico-governo-sergipe",
  "governador-sanciona-tarifa-zero-domingos",
  "tce-prazo-30-dias-prefeituras-gastos-shows",
  "senadora-confirma-pre-candidatura-governo",
];

const seedContext = { seed: true };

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
        role: "admin",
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

  // Autores (repórteres e colunistas). Indexados por nome para ligar às matérias.
  const authorIdByName: Record<string, number> = {};
  for (const a of authors) {
    const doc = await payload.create({
      collection: "authors",
      data: {
        name: a.name,
        slug: a.slug,
        role: a.role,
        bio: a.bio,
        initials: a.initials,
        avatarClass: a.avatarClass,
        isColumnist: a.isColumnist,
        email: a.email,
        latestTitle: a.latestTitle,
      },
    });
    authorIdByName[a.name] = doc.id;
  }
  console.log(`${authors.length} autores criados`);

  // Logins de editor para os colunistas (vinculados ao perfil de autor).
  const columnistPassword =
    process.env.SEED_COLUMNIST_PASSWORD ?? "colunista123";
  let columnistLogins = 0;
  for (const a of authors) {
    if (!a.isColumnist) continue;
    const email = `${a.slug.replace(/-/g, ".")}@poderse.com.br`;
    await payload.create({
      collection: "users",
      data: {
        email,
        password: columnistPassword,
        name: a.name,
        role: "colunista",
        author: authorIdByName[a.name],
      },
    });
    columnistLogins++;
  }
  console.log(`${columnistLogins} logins de colunista criados`);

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
      context: seedContext,
      draft: false,
      data: {
        title: a.title,
        slug: a.slug,
        subtitle: a.subtitle,
        category: categoryIds[a.categorySlug],
        author: authorIdByName[a.author],
        publishedAt: a.publishedAt,
        image: media.id,
        body: toLexical(a.body),
        tags: a.tags.map((tag) => ({ tag })),
        editorialStatus: "published",
        manchete: a.slug === MANCHETE_SLUG,
        maisLida: MAIS_LIDAS_SLUGS.includes(a.slug),
        _status: "published",
      },
    });
    articleIds[a.slug] = doc.id;
  }
  console.log(`${articles.length} matérias e ${mediaCount} mídias criadas`);

  // Audiência inicial (para o bloco "Mais lidas" refletir números desde o seed).
  const initialViews: Record<string, number> = {
    "jantar-aracaju-aproximacao-grupos-rivais-interior": 4820,
    "pesquisa-empate-tecnico-governo-sergipe": 4310,
    "governador-sanciona-tarifa-zero-domingos": 3675,
    "tce-prazo-30-dias-prefeituras-gastos-shows": 2940,
    "senadora-confirma-pre-candidatura-governo": 2515,
  };
  for (const [slug, count] of Object.entries(initialViews)) {
    if (articleIds[slug]) {
      await payload.create({
        collection: "article-views",
        data: { slug, count },
      });
    }
  }
  console.log(`${Object.keys(initialViews).length} contadores de audiência criados`);

  const googleAdMetrics = createDemoGoogleAdMetrics();
  const googleAdMetricsResult = await upsertGoogleAdMetricRows(
    payload,
    googleAdMetrics
  );
  console.log(
    `${googleAdMetrics.length} métricas Google de demonstração criadas/atualizadas ` +
      `(${googleAdMetricsResult.created} novas, ${googleAdMetricsResult.updated} atualizadas)`
  );

  // Configurações do site (redes sociais, contato, textos institucionais).
  await payload.updateGlobal({
    slug: "settings",
    data: {
      tagline: "A política de Sergipe, sem rodeios.",
      footerDescription:
        "Portal de notícias dedicado à política do estado de Sergipe: governo, Assembleia, prefeituras, eleições e justiça.",
      whatsapp: "#",
      instagram: "#",
      x: "#",
      youtube: "#",
      redacaoEmail: "redacao@poderse.com.br",
      comercialEmail: "comercial@poderse.com.br",
      address: "Aracaju — Sergipe",
    },
  });
  console.log("Configurações do site definidas");

  await payload.updateGlobal({
    slug: "homepage",
    data: {
      heroArticle: articleIds[MANCHETE_SLUG],
      sectionCategories: [
        categoryIds.governo,
        categoryIds.alese,
        categoryIds.eleicoes,
        categoryIds.prefeituras,
      ],
      tickerMode: "latest",
      tickerLimit: 6,
    },
  });
  console.log("Home configurada");

  console.log("Seed concluído.");
  process.exit(0);
}

run().catch((err) => {
  console.error("Seed falhou:", err);
  process.exit(1);
});
