import type { Metadata } from "next";
import ProsePage from "@/components/ProsePage";

export const metadata: Metadata = {
  title: "Política editorial",
  description:
    "Como o PoderSE apura, publica e corrige suas reportagens. Expediente e princípios editoriais.",
  alternates: { canonical: "/politica-editorial" },
};

export default function PoliticaEditorialPage() {
  return (
    <ProsePage
      eyebrow="Institucional"
      title="Política editorial"
      intro="Os critérios que orientam a apuração, a publicação e a correção do nosso conteúdo."
      updatedAt="julho de 2026"
    >
      <h2>Apuração e fontes</h2>
      <p>
        Buscamos sempre confirmar informações com mais de uma fonte e ouvir os
        envolvidos antes da publicação. Quando uma parte citada não se manifesta
        até o fechamento, registramos que o espaço permanece aberto.
      </p>
      <h2>Correções</h2>
      <p>
        Erros são corrigidos assim que identificados, com nota informando a
        alteração quando ela for relevante para o entendimento da matéria.
        Pedidos de correção e direito de resposta devem ser enviados para{" "}
        <a href="mailto:redacao@poderse.com.br">redacao@poderse.com.br</a>.
      </p>
      <h2>Publicidade e conteúdo patrocinado</h2>
      <p>
        Conteúdo comercial é sempre identificado como tal e produzido de forma
        separada da redação. Anunciar no PoderSE não dá a nenhuma empresa,
        partido ou candidato influência sobre a cobertura jornalística.
      </p>
      <h2>Expediente</h2>
      <p>
        <strong>PoderSE — Política de Sergipe</strong>
        <br />
        Aracaju, Sergipe
        <br />
        Redação: <a href="mailto:redacao@poderse.com.br">redacao@poderse.com.br</a>
        <br />
        Comercial:{" "}
        <a href="mailto:comercial@poderse.com.br">comercial@poderse.com.br</a>
      </p>
    </ProsePage>
  );
}
