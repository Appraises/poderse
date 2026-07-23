import type { Metadata } from "next";
import ProsePage from "@/components/ProsePage";

export const metadata: Metadata = {
  title: "Newsletter confirmada",
  robots: { index: false },
};

interface Props {
  searchParams: Promise<{ status?: string }>;
}

export default async function NewsletterConfirmadoPage({ searchParams }: Props) {
  const { status } = await searchParams;
  const ok = status === "ok";

  return (
    <ProsePage
      eyebrow="Newsletter"
      title={ok ? "Inscrição confirmada" : "Link inválido"}
      intro={
        ok
          ? "Pronto. Seu e-mail foi confirmado para receber o resumo do PoderSE."
          : "Não encontramos uma inscrição pendente para este link."
      }
    >
      <p>
        {ok
          ? "A partir de agora você pode receber nossos envios editoriais conforme a programação da redação."
          : "Você pode tentar se cadastrar novamente pelo formulário de newsletter do site."}
      </p>
    </ProsePage>
  );
}
