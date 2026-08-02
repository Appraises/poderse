import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import JsonLd from "@/components/JsonLd";
import ProsePage from "@/components/ProsePage";
import { getArchiveYears } from "@/lib/content";
import { absoluteUrl } from "@/lib/site";
import { breadcrumbJsonLd, collectionPageJsonLd } from "@/lib/structuredData";

interface Props {
  params: Promise<{ year: string }>;
}

function validYear(value: string) {
  return /^\d{4}$/.test(value);
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { year } = await params;
  if (!validYear(year)) return {};
  return {
    title: `Arquivo de ${year}`,
    description: `Matérias publicadas em ${year} no PoderSE.`,
    alternates: { canonical: absoluteUrl(`/arquivo/${year}`) },
    openGraph: {
      title: `Arquivo de ${year} | PoderSE`,
      description: `Matérias publicadas em ${year} no PoderSE.`,
      url: absoluteUrl(`/arquivo/${year}`),
    },
    twitter: {
      card: "summary_large_image",
      title: `Arquivo de ${year} | PoderSE`,
      description: `Matérias publicadas em ${year} no PoderSE.`,
    },
  };
}

export default async function ArquivoAnoPage({ params }: Props) {
  const { year } = await params;
  if (!validYear(year)) notFound();

  const years = await getArchiveYears();
  const data = years.find((item) => item.year === year);
  if (!data) notFound();
  const path = `/arquivo/${year}`;
  const description = `Matérias publicadas em ${year} no PoderSE.`;
  const crumbs = [
    { label: "Início", href: "/" },
    { label: "Arquivo", href: "/arquivo" },
    { label: year, href: path },
  ];

  return (
    <>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@graph": [
            collectionPageJsonLd({
              name: `Arquivo de ${year}`,
              description,
              path,
            }),
            breadcrumbJsonLd(crumbs),
          ],
        }}
      />
      <ProsePage
        eyebrow="Arquivo"
        title={`Arquivo de ${year}`}
        intro={`${data.count} matéria${data.count === 1 ? "" : "s"} publicada${
          data.count === 1 ? "" : "s"
        } em ${year}.`}
      >
        <ul>
          {data.months.map((month) => (
            <li key={`${month.year}-${month.month}`}>
              <Link href={`/arquivo/${month.year}/${month.month}`}>
                {month.label}
              </Link>{" "}
              <span className="text-muted">({month.count})</span>
            </li>
          ))}
        </ul>
      </ProsePage>
    </>
  );
}
