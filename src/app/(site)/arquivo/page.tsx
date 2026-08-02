import type { Metadata } from "next";
import Link from "next/link";
import JsonLd from "@/components/JsonLd";
import ProsePage from "@/components/ProsePage";
import { getArchiveYears } from "@/lib/content";
import { absoluteUrl } from "@/lib/site";
import { breadcrumbJsonLd, collectionPageJsonLd } from "@/lib/structuredData";

export const metadata: Metadata = {
  title: "Arquivo",
  description: "Arquivo mensal de matérias publicadas pelo PoderSE.",
  alternates: { canonical: absoluteUrl("/arquivo") },
  openGraph: {
    title: "Arquivo | PoderSE",
    description: "Arquivo mensal de matérias publicadas pelo PoderSE.",
    url: absoluteUrl("/arquivo"),
  },
  twitter: {
    card: "summary_large_image",
    title: "Arquivo | PoderSE",
    description: "Arquivo mensal de matérias publicadas pelo PoderSE.",
  },
};

export default async function ArquivoPage() {
  const years = await getArchiveYears();
  const crumbs = [
    { label: "Início", href: "/" },
    { label: "Arquivo", href: "/arquivo" },
  ];

  return (
    <>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@graph": [
            collectionPageJsonLd({
              name: "Arquivo",
              description: "Arquivo mensal de matérias publicadas pelo PoderSE.",
              path: "/arquivo",
            }),
            breadcrumbJsonLd(crumbs),
          ],
        }}
      />
      <ProsePage
        eyebrow="Arquivo"
        title="Arquivo"
        intro="Navegue pelas matérias publicadas por ano e mês."
      >
        {years.length === 0 ? (
          <p>Nenhuma matéria publicada ainda.</p>
        ) : (
          <div className="space-y-6">
            {years.map((year) => (
              <section key={year.year}>
                <h2>
                  <Link href={`/arquivo/${year.year}`}>{year.year}</Link>{" "}
                  <span className="text-muted">({year.count})</span>
                </h2>
                <ul>
                  {year.months.map((month) => (
                    <li key={`${month.year}-${month.month}`}>
                      <Link href={`/arquivo/${month.year}/${month.month}`}>
                        {month.label}
                      </Link>{" "}
                      <span className="text-muted">({month.count})</span>
                    </li>
                  ))}
                </ul>
              </section>
            ))}
          </div>
        )}
      </ProsePage>
    </>
  );
}
