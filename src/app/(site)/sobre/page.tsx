import type { Metadata } from "next";
import ProsePage from "@/components/ProsePage";

export const metadata: Metadata = {
  title: "Quem somos",
  description:
    "O PoderSE é um portal independente de cobertura política do estado de Sergipe.",
  alternates: { canonical: "/sobre" },
};

export default function SobrePage() {
  return (
    <ProsePage
      eyebrow="Institucional"
      title="Quem somos"
      intro="Jornalismo dedicado à política de Sergipe — com apuração, contexto e independência."
    >
      <p>
        O <strong>PoderSE</strong> é um portal de notícias voltado exclusivamente
        à cobertura da política sergipana: o Governo do Estado, a Assembleia
        Legislativa (ALESE), as prefeituras, o Judiciário, o Ministério Público e
        os bastidores das articulações partidárias e eleitorais.
      </p>
      <p>
        Nossa proposta é acompanhar de perto as decisões que afetam a vida de
        quem vive em Sergipe — do orçamento do Estado às obras nos municípios —,
        oferecendo apuração criteriosa, contexto e pluralidade de fontes.
      </p>
      <h2>Nossos princípios</h2>
      <ul>
        <li>
          <strong>Independência.</strong> Não nos alinhamos a partidos, governos
          ou grupos econômicos.
        </li>
        <li>
          <strong>Apuração.</strong> Toda informação passa por checagem e busca
          ouvir os lados envolvidos.
        </li>
        <li>
          <strong>Transparência.</strong> Corrigimos erros de forma clara e
          identificamos conteúdo publicitário.
        </li>
      </ul>
      <h2>Fale com a redação</h2>
      <p>
        Sugestões de pauta, denúncias e direito de resposta:{" "}
        <a href="mailto:redacao@poderse.com.br">redacao@poderse.com.br</a>.
        Para anúncios e parcerias, veja a página{" "}
        <a href="/anuncie">Anuncie</a>.
      </p>
      <p className="text-sm text-muted">
        Projeto em desenvolvimento. O conteúdo atualmente publicado é de
        demonstração — pessoas, cargos e fatos citados são fictícios.
      </p>
    </ProsePage>
  );
}
