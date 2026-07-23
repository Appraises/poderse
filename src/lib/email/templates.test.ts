import { describe, expect, it } from "vitest";
import {
  newsletterCampaignEmail,
  newsletterConfirmationEmail,
  passwordResetEmail,
} from "@/lib/email/templates";
import type { Article, NewsletterCampaign, Subscriber } from "@/payload-types";

describe("email templates", () => {
  it("renders confirmation email with html and plain text", () => {
    const email = newsletterConfirmationEmail({
      confirmUrl: "https://poderse.com.br/newsletter/confirmar/token",
    });

    expect(email.subject).toContain("PoderSE");
    expect(email.html).toContain("Confirmar");
    expect(email.html).toContain("https://poderse.com.br/newsletter/confirmar/token");
    expect(email.text).toContain("https://poderse.com.br/newsletter/confirmar/token");
  });

  it("escapes campaign content and adds unsubscribe headers", () => {
    const campaign = {
      subject: "Resumo <especial>",
      preheader: "Bastidores & poder",
      intro: "Abertura com <script>alert(1)</script>",
    } as NewsletterCampaign;
    const subscriber = {
      email: "leitor@example.com",
    } as Subscriber;
    const article = {
      title: "Titulo <perigoso>",
      subtitle: "Linha fina & contexto",
      slug: "titulo-perigoso",
      category: { name: "Politica" },
      image: {
        url: "/media/foto.jpg",
      },
    } as Article;

    const email = newsletterCampaignEmail({
      campaign,
      subscriber,
      articles: [article],
      unsubscribeUrl: "https://poderse.com.br/newsletter/descadastrar/token",
    });

    expect(email.html).toContain("Resumo &lt;especial&gt;");
    expect(email.html).not.toContain("<script>");
    expect(email.html).toContain("Linha fina &amp; contexto");
    expect(email.text).toContain("Titulo <perigoso>");
    expect(email.headers?.["List-Unsubscribe"]).toBe(
      "<https://poderse.com.br/newsletter/descadastrar/token>"
    );
    expect(email.headers?.["List-Unsubscribe-Post"]).toBe(
      "List-Unsubscribe=One-Click"
    );
  });

  it("renders password reset with reset url", () => {
    const email = passwordResetEmail({
      resetUrl: "https://poderse.com.br/admin/reset/token",
      user: { name: "Editor" },
    });

    expect(email.subject).toContain("senha");
    expect(email.html).toContain("https://poderse.com.br/admin/reset/token");
    expect(email.text).toContain("https://poderse.com.br/admin/reset/token");
  });
});
