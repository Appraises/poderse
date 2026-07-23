import type { Metadata } from "next";
import ProsePage from "@/components/ProsePage";

export const metadata: Metadata = {
  title: "Política de privacidade",
  description:
    "Como o PoderSE coleta, usa e protege dados pessoais, em conformidade com a LGPD.",
  alternates: { canonical: "/privacidade" },
};

export default function PrivacidadePage() {
  return (
    <ProsePage
      eyebrow="Institucional"
      title="Política de privacidade"
      intro="Como tratamos seus dados pessoais, em conformidade com a Lei Geral de Proteção de Dados (Lei nº 13.709/2018)."
      updatedAt="julho de 2026"
    >
      <h2>1. Dados que coletamos</h2>
      <ul>
        <li>
          <strong>Newsletter:</strong> o e-mail que você informa ao se cadastrar
          para receber nosso resumo diário.
        </li>
        <li>
          <strong>Navegação:</strong> dados técnicos como páginas visitadas e
          tipo de dispositivo, coletados por ferramentas de audiência quando você
          aceita os cookies.
        </li>
      </ul>
      <h2>2. Como usamos</h2>
      <p>
        Usamos seu e-mail apenas para enviar a newsletter à qual você se
        inscreveu. Dados de navegação são usados de forma agregada para entender
        a audiência e melhorar o site. Não vendemos seus dados.
      </p>
      <h2>3. Cookies</h2>
      <p>
        Utilizamos cookies essenciais ao funcionamento do site e, mediante seu
        consentimento, cookies de medição de audiência. Você pode aceitar ou
        recusar os cookies não essenciais no aviso exibido ao acessar o portal.
      </p>
      <h2>4. Seus direitos</h2>
      <p>
        Você pode solicitar acesso, correção ou exclusão dos seus dados, bem como
        cancelar a newsletter a qualquer momento pelo link presente em cada
        e-mail ou escrevendo para{" "}
        <a href="mailto:redacao@poderse.com.br">redacao@poderse.com.br</a>.
      </p>
      <h2>5. Contato do encarregado (DPO)</h2>
      <p>
        Dúvidas sobre este documento ou sobre o tratamento de dados podem ser
        enviadas para{" "}
        <a href="mailto:redacao@poderse.com.br">redacao@poderse.com.br</a>.
      </p>
    </ProsePage>
  );
}
