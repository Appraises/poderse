import Link from "next/link";
import AdSlot from "@/components/AdSlot";
import CardNoticia from "@/components/CardNoticia";
import Colunistas from "@/components/Colunistas";
import HeroManchete from "@/components/HeroManchete";
import JsonLd from "@/components/JsonLd";
import MaisLidas from "@/components/MaisLidas";
import Newsletter from "@/components/Newsletter";
import NewsTicker from "@/components/NewsTicker";
import SectionBlock from "@/components/SectionBlock";
import { getColumnists, getHomepageData } from "@/lib/content";
import { absoluteUrl, SITE_DESCRIPTION, SITE_NAME } from "@/lib/site";

export const revalidate = 60;

export default async function Home() {
  const data = await getHomepageData();

  if (!data) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-24 text-center">
        <h1 className="font-serif font-black text-2xl">
          Nenhuma matéria publicada ainda
        </h1>
        <p className="mt-3 text-muted">
          Publique a primeira matéria no{" "}
          <Link href="/admin" className="text-brand font-bold hover:underline">
            painel administrativo
          </Link>{" "}
          ou rode <code className="bg-neutral-100 px-1">npm run seed</code>.
        </p>
      </div>
    );
  }

  const columnists = await getColumnists();

  return (
    <>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@graph": [
            {
              "@type": "NewsMediaOrganization",
              "@id": absoluteUrl("/#organization"),
              name: SITE_NAME,
              url: absoluteUrl("/"),
              description: SITE_DESCRIPTION,
              areaServed: { "@type": "State", name: "Sergipe" },
            },
            {
              "@type": "WebSite",
              "@id": absoluteUrl("/#website"),
              name: SITE_NAME,
              url: absoluteUrl("/"),
              publisher: { "@id": absoluteUrl("/#organization") },
              potentialAction: {
                "@type": "SearchAction",
                target: {
                  "@type": "EntryPoint",
                  urlTemplate: absoluteUrl("/busca?q={search_term_string}"),
                },
                "query-input": "required name=search_term_string",
              },
            },
          ],
        }}
      />

      <NewsTicker items={data.ticker} />

      <div className="mx-auto max-w-6xl px-4">
        <div className="py-6">
          <HeroManchete hero={data.hero} related={data.heroRelated} />
        </div>

        {/* Destaques secundários */}
        <section className="border-t border-rule pt-6 pb-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {data.secondary.map((article) => (
            <CardNoticia key={article.slug} article={article} />
          ))}
        </section>

        <AdSlot slot="home-leaderboard" format="leaderboard" />

        {/* Editorias + sidebar */}
        <div className="py-8 grid gap-10 lg:grid-cols-3">
          <div className="lg:col-span-2 space-y-10">
            {data.sections.map((section) => (
              <SectionBlock
                key={section.category.slug}
                category={section.category}
                articles={section.articles}
              />
            ))}
          </div>
          <aside className="space-y-8">
            <MaisLidas articles={data.mostRead} />
            <AdSlot slot="home-sidebar-rectangle" format="rectangle" />
            <Newsletter />
          </aside>
        </div>
      </div>

      {columnists.length > 0 && <Colunistas columnists={columnists} />}
    </>
  );
}
