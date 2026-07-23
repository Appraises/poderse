import type { Metadata } from "next";
import ProsePage from "@/components/ProsePage";

export const metadata: Metadata = {
  title: "Anuncie",
  description:
    "Anuncie no PoderSE e fale com quem acompanha a política de Sergipe. Formatos e contato comercial.",
  alternates: { canonical: "/anuncie" },
};

export default function AnunciePage() {
  return (
    <ProsePage
      eyebrow="Comercial"
      title="Anuncie no PoderSE"
      intro="Sua marca diante de um público qualificado e engajado na política e na gestão pública de Sergipe."
    >
      <p>
        O PoderSE reúne uma audiência interessada em governo, economia, eleições
        e gestão pública — gestores, lideranças, servidores, empresários e
        formadores de opinião de todo o estado.
      </p>
      <h2>Formatos disponíveis</h2>
      <ul>
        <li>
          <strong>Super banner</strong> (970×90) no topo das páginas.
        </li>
        <li>
          <strong>Retângulo</strong> (300×250) na lateral das editorias e
          matérias.
        </li>
        <li>
          <strong>Conteúdo patrocinado</strong>, sempre identificado, produzido
          conforme nossa{" "}
          <a href="/politica-editorial">política editorial</a>.
        </li>
        <li>
          <strong>Newsletter</strong> diária, com espaço de patrocínio.
        </li>
      </ul>
      <h2>Fale com o comercial</h2>
      <p>
        Peça o midiakit e os valores pelo e-mail{" "}
        <a href="mailto:comercial@poderse.com.br">comercial@poderse.com.br</a>.
        Retornamos em até dois dias úteis.
      </p>
    </ProsePage>
  );
}
