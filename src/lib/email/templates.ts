import { absoluteUrl, SITE_DESCRIPTION, SITE_NAME } from "@/lib/site";
import {
  newsletterClickUrl,
  newsletterOpenPixelUrl,
} from "@/lib/newsletterTracking";
import type {
  Article,
  Category,
  Media,
  NewsletterCampaign,
  Subscriber,
  User,
} from "@/payload-types";

export interface RenderedEmail {
  subject: string;
  html: string;
  text: string;
  headers?: Record<string, string>;
}

const BRAND = "#cc2600";
const BRAND_DARK = "#801700";
const BORDER = "#e5e5e5";
const MUTED = "#6b7280";
const TEXT = "#111111";
const BG = "#f5f5f5";

export function escapeHTML(value: unknown): string {
  return String(value ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

function cleanText(value: unknown): string {
  return String(value ?? "").replace(/\s+/g, " ").trim();
}

function paragraphHTML(value?: string | null): string {
  return String(value ?? "")
    .split(/\n{2,}|\r?\n/)
    .map((part) => cleanText(part))
    .filter(Boolean)
    .map(
      (part) =>
        `<p style="margin:0 0 14px;font-size:15px;line-height:1.6;color:${TEXT}">${escapeHTML(part)}</p>`
    )
    .join("");
}

function brandHTML() {
  return `<strong style="font-family:Georgia,'Times New Roman',serif;font-size:28px;line-height:1;color:${TEXT};letter-spacing:0">Poder<span style="display:inline-block;background:${BRAND};color:#fff;padding:1px 5px 2px;margin-left:3px">SE</span></strong>`;
}

function buttonHTML(label: string, href: string) {
  return `<table role="presentation" cellspacing="0" cellpadding="0" style="margin:24px 0">
    <tr>
      <td style="border-radius:0;background:${BRAND}">
        <a href="${escapeHTML(href)}" style="display:inline-block;padding:13px 18px;color:#fff;font-size:13px;font-weight:800;text-decoration:none;text-transform:uppercase;letter-spacing:.04em">${escapeHTML(label)}</a>
      </td>
    </tr>
  </table>`;
}

function baseEmailLayout({
  title,
  preheader,
  body,
  footerNote,
  unsubscribeUrl,
}: {
  title: string;
  preheader: string;
  body: string;
  footerNote?: string;
  unsubscribeUrl?: string;
}) {
  const escapedPreheader = escapeHTML(preheader);
  const escapedTitle = escapeHTML(title);

  return `<!doctype html>
<html lang="pt-BR">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width,initial-scale=1">
    <title>${escapedTitle}</title>
  </head>
  <body style="margin:0;padding:0;background:${BG};font-family:Arial,Helvetica,sans-serif;color:${TEXT}">
    <span style="display:none!important;visibility:hidden;opacity:0;color:transparent;height:0;width:0;overflow:hidden;mso-hide:all">${escapedPreheader}</span>
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background:${BG};padding:24px 12px">
      <tr>
        <td align="center">
          <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="width:100%;max-width:640px;background:#fff;border:1px solid ${BORDER}">
            <tr>
              <td style="padding:22px 24px;border-bottom:4px solid ${BRAND}">
                ${brandHTML()}
                <p style="margin:8px 0 0;font-size:12px;line-height:1.4;color:${MUTED};text-transform:uppercase;letter-spacing:.08em">${escapeHTML(SITE_DESCRIPTION)}</p>
              </td>
            </tr>
            <tr>
              <td style="padding:28px 24px 24px">
                <h1 style="font-family:Georgia,'Times New Roman',serif;font-size:28px;line-height:1.15;margin:0 0 18px;color:${TEXT};letter-spacing:0">${escapedTitle}</h1>
                ${body}
              </td>
            </tr>
            <tr>
              <td style="padding:20px 24px;background:#fafafa;border-top:1px solid ${BORDER};font-size:12px;line-height:1.6;color:${MUTED}">
                <p style="margin:0 0 8px">${escapeHTML(footerNote ?? `${SITE_NAME} - Política de Sergipe`)}</p>
                ${
                  unsubscribeUrl
                    ? `<p style="margin:0">Não quer mais receber? <a href="${escapeHTML(unsubscribeUrl)}" style="color:${BRAND_DARK};font-weight:bold;text-decoration:none">Descadastrar</a>.</p>`
                    : ""
                }
              </td>
            </tr>
          </table>
        </td>
      </tr>
    </table>
  </body>
</html>`;
}

function relationCategoryName(category: Article["category"]): string {
  if (typeof category === "object" && category) {
    return cleanText((category as Category).name);
  }
  return "";
}

function mediaUrl(media: number | Media | null | undefined): string {
  if (typeof media !== "object" || !media) return "";
  const value = media as Media;
  const url =
    value.sizes?.card?.url ??
    value.sizes?.thumbnail?.url ??
    value.url ??
    value.thumbnailURL;
  return url ? absoluteUrl(url) : "";
}

function articleUrl(
  article: Article,
  campaignID: string | number,
  trackingKey?: string
): string {
  const publicUrl = absoluteUrl(`/noticia/${article.slug}`);
  return newsletterClickUrl(trackingKey, publicUrl, campaignID);
}

function articleHTML(
  article: Article,
  index: number,
  campaignID: string | number,
  trackingKey?: string
) {
  const title = cleanText(article.title);
  const subtitle = cleanText(article.subtitle);
  const category = relationCategoryName(article.category);
  const href = articleUrl(article, campaignID, trackingKey);
  const image = mediaUrl(article.image);
  const featured = index === 0;

  return `<table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="border-top:1px solid ${BORDER};padding-top:${featured ? "20px" : "16px"};margin-top:${featured ? "4px" : "0"}">
    <tr>
      ${
        image
          ? `<td width="${featured ? "176" : "132"}" valign="top" style="padding:0 16px 16px 0">
              <a href="${escapeHTML(href)}" style="text-decoration:none">
                <img src="${escapeHTML(image)}" width="${featured ? "176" : "132"}" alt="" style="display:block;width:100%;max-width:${featured ? "176px" : "132px"};height:auto;border:0">
              </a>
            </td>`
          : ""
      }
      <td valign="top" style="padding:0 0 16px">
        ${
          category
            ? `<p style="margin:0 0 6px;font-size:11px;line-height:1.2;color:${BRAND};font-weight:800;text-transform:uppercase;letter-spacing:.08em">${escapeHTML(category)}</p>`
            : ""
        }
        <h2 style="font-family:Georgia,'Times New Roman',serif;font-size:${featured ? "23px" : "19px"};line-height:1.2;margin:0 0 8px;color:${TEXT};letter-spacing:0">
          <a href="${escapeHTML(href)}" style="color:${TEXT};text-decoration:none">${escapeHTML(title)}</a>
        </h2>
        ${
          subtitle
            ? `<p style="margin:0 0 12px;font-size:14px;line-height:1.55;color:${MUTED}">${escapeHTML(subtitle)}</p>`
            : ""
        }
        <a href="${escapeHTML(href)}" style="color:${BRAND_DARK};font-size:13px;font-weight:800;text-decoration:none;text-transform:uppercase;letter-spacing:.04em">Ler no ${escapeHTML(SITE_NAME)}</a>
      </td>
    </tr>
  </table>`;
}

function articlesText(
  articles: Article[],
  campaignID: string | number,
  trackingKey?: string
) {
  return articles
    .map((article, index) =>
      [
        `${index + 1}. ${cleanText(article.title)}`,
        cleanText(article.subtitle),
        articleUrl(article, campaignID, trackingKey),
      ]
        .filter(Boolean)
        .join("\n")
    )
    .join("\n\n");
}

function unsubscribeHeaders(unsubscribeUrl: string): Record<string, string> {
  return {
    "List-Unsubscribe": `<${unsubscribeUrl}>`,
    "List-Unsubscribe-Post": "List-Unsubscribe=One-Click",
  };
}

export function newsletterConfirmationEmail({
  confirmUrl,
}: {
  confirmUrl: string;
}): RenderedEmail {
  const subject = `Confirme sua inscrição no ${SITE_NAME}`;
  const title = "Confirme sua inscrição";
  const preheader =
    "Confirme seu e-mail para receber o resumo da política sergipana.";

  const body = `${paragraphHTML(
    "Para receber o resumo diário da política sergipana, confirme seu e-mail no botão abaixo."
  )}
    ${buttonHTML("Confirmar inscrição", confirmUrl)}
    <p style="margin:0;font-size:13px;line-height:1.6;color:${MUTED}">Se o botão não funcionar, copie e cole este link no navegador:<br><a href="${escapeHTML(confirmUrl)}" style="color:${BRAND_DARK};word-break:break-all">${escapeHTML(confirmUrl)}</a></p>
    <p style="margin:18px 0 0;font-size:12px;line-height:1.6;color:${MUTED}">Se você não pediu este cadastro, ignore esta mensagem.</p>`;

  return {
    subject,
    html: baseEmailLayout({
      title,
      preheader,
      body,
      footerNote: "Mensagem automática de confirmação de newsletter.",
    }),
    text: [
      title,
      "",
      "Para receber o resumo diário da política sergipana, confirme seu e-mail:",
      confirmUrl,
      "",
      "Se você não pediu este cadastro, ignore esta mensagem.",
    ].join("\n"),
  };
}

export function newsletterCampaignEmail({
  campaign,
  subscriber,
  articles,
  unsubscribeUrl,
  trackingKey,
}: {
  campaign: NewsletterCampaign;
  subscriber: Subscriber;
  articles: Article[];
  unsubscribeUrl: string;
  trackingKey?: string;
}): RenderedEmail {
  const subject = cleanText(campaign.subject) || `Resumo do ${SITE_NAME}`;
  const preheader =
    cleanText(campaign.preheader) ||
    "As principais movimentações da política de Sergipe.";
  const intro = cleanText(campaign.intro);
  const date = new Intl.DateTimeFormat("pt-BR", {
    dateStyle: "long",
    timeZone: "America/Sao_Paulo",
  }).format(new Date());

  const openPixel = newsletterOpenPixelUrl(trackingKey);
  const body = `<p style="margin:0 0 8px;font-size:12px;line-height:1.4;color:${MUTED};text-transform:uppercase;letter-spacing:.08em">${escapeHTML(date)}</p>
    ${intro ? paragraphHTML(intro) : paragraphHTML(preheader)}
    ${articles
      .map((article, index) => articleHTML(article, index, campaign.id, trackingKey))
      .join("")}
    <p style="margin:20px 0 0;font-size:12px;line-height:1.6;color:${MUTED}">
      Você recebe este e-mail porque se cadastrou no ${escapeHTML(SITE_NAME)} com ${escapeHTML(subscriber.email)}.
    </p>
    ${
      openPixel
        ? `<img src="${escapeHTML(openPixel)}" width="1" height="1" alt="" style="display:block;width:1px;height:1px;border:0;opacity:0">`
        : ""
    }`;

  return {
    subject,
    html: baseEmailLayout({
      title: subject,
      preheader,
      body,
      footerNote: `${SITE_NAME} - resumo editorial para assinantes.`,
      unsubscribeUrl,
    }),
    text: [
      subject,
      preheader,
      intro,
      articlesText(articles, campaign.id, trackingKey),
      "",
      `Você recebe este e-mail porque se cadastrou no ${SITE_NAME} com ${subscriber.email}.`,
      `Descadastrar: ${unsubscribeUrl}`,
    ]
      .filter(Boolean)
      .join("\n\n"),
    headers: unsubscribeHeaders(unsubscribeUrl),
  };
}

export function passwordResetEmail({
  resetUrl,
  user,
}: {
  resetUrl: string;
  user?: Partial<User> | null;
}): RenderedEmail {
  const subject = `Redefina sua senha no ${SITE_NAME}`;
  const name = cleanText(user?.name) || cleanText(user?.email) || "editor";
  const preheader = "Use este link para criar uma nova senha de acesso ao painel.";
  const body = `${paragraphHTML(
    `Olá, ${name}. Recebemos uma solicitação para redefinir a senha do seu acesso ao painel do ${SITE_NAME}.`
  )}
    ${buttonHTML("Redefinir senha", resetUrl)}
    <p style="margin:0;font-size:13px;line-height:1.6;color:${MUTED}">Este link expira por segurança. Se o botão não funcionar, copie e cole este link no navegador:<br><a href="${escapeHTML(resetUrl)}" style="color:${BRAND_DARK};word-break:break-all">${escapeHTML(resetUrl)}</a></p>
    <p style="margin:18px 0 0;font-size:12px;line-height:1.6;color:${MUTED}">Se você não pediu essa alteração, ignore este e-mail.</p>`;

  return {
    subject,
    html: baseEmailLayout({
      title: "Redefinição de senha",
      preheader,
      body,
      footerNote: "Mensagem automática de segurança do painel PoderSE.",
    }),
    text: [
      "Redefinição de senha",
      "",
      `Olá, ${name}. Recebemos uma solicitação para redefinir a senha do seu acesso ao painel do ${SITE_NAME}.`,
      resetUrl,
      "",
      "Se você não pediu essa alteração, ignore este e-mail.",
    ].join("\n"),
  };
}
