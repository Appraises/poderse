import type { Metadata } from "next";
import Link from "next/link";
import ProsePage from "@/components/ProsePage";
import { getArchiveMonths } from "@/lib/content";

export const metadata: Metadata = {
  title: "Arquivo",
  description: "Arquivo mensal de matérias publicadas pelo PoderSE.",
  alternates: { canonical: "/arquivo" },
};

export default async function ArquivoPage() {
  const months = await getArchiveMonths();

  return (
    <ProsePage
      eyebrow="Arquivo"
      title="Arquivo"
      intro="Navegue pelas matérias publicadas por mês."
    >
      {months.length === 0 ? (
        <p>Nenhuma matéria publicada ainda.</p>
      ) : (
        <ul>
          {months.map((month) => (
            <li key={`${month.year}-${month.month}`}>
              <Link href={`/arquivo/${month.year}/${month.month}`}>
                {month.label}
              </Link>{" "}
              <span className="text-muted">({month.count})</span>
            </li>
          ))}
        </ul>
      )}
    </ProsePage>
  );
}
