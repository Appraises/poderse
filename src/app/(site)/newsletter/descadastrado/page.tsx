import type { Metadata } from "next";
import ProsePage from "@/components/ProsePage";

export const metadata: Metadata = {
  title: "Newsletter cancelada",
  robots: { index: false },
};

interface Props {
  searchParams: Promise<{ status?: string }>;
}

export default async function NewsletterDescadastradoPage({
  searchParams,
}: Props) {
  const { status } = await searchParams;
  const ok = status === "ok";

  return (
    <ProsePage
      eyebrow="Newsletter"
      title={ok ? "Descadastro concluído" : "Link inválido"}
      intro={
        ok
          ? "Seu e-mail foi removido dos próximos envios."
          : "Não encontramos uma inscrição ativa para este link."
      }
    >
      <p>
        {ok
          ? "Se mudar de ideia, você pode se cadastrar novamente a qualquer momento."
          : "Se você ainda estiver recebendo mensagens, fale com a redação para verificarmos manualmente."}
      </p>
    </ProsePage>
  );
}
