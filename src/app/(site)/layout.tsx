import type { Metadata } from "next";
import { Merriweather, Sora } from "next/font/google";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import Analytics from "@/components/Analytics";
import CookieConsent from "@/components/CookieConsent";
import { getCategories, getSettings } from "@/lib/content";
import {
  absoluteUrl,
  SITE_DESCRIPTION,
  SITE_NAME,
  SITE_SOCIAL_IMAGE_PATH,
  SITE_TAGLINE,
  SITE_URL,
} from "@/lib/site";
import "../globals.css";

// Sora é a tipografia primária definida no manual de identidade visual.
const sora = Sora({
  variable: "--font-sora",
  weight: ["300", "400", "500", "600", "700", "800"],
  subsets: ["latin"],
});

const merriweather = Merriweather({
  variable: "--font-merriweather",
  weight: ["300", "400", "700", "900"],
  subsets: ["latin"],
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: `${SITE_NAME} — ${SITE_TAGLINE}`,
    template: `%s | ${SITE_NAME}`,
  },
  description: SITE_DESCRIPTION,
  openGraph: {
    type: "website",
    siteName: SITE_NAME,
    locale: "pt_BR",
    url: SITE_URL,
    title: `${SITE_NAME} — ${SITE_TAGLINE}`,
    description: SITE_DESCRIPTION,
    images: [
      {
        url: absoluteUrl(SITE_SOCIAL_IMAGE_PATH),
        width: 1200,
        height: 630,
        type: "image/png",
        alt: `${SITE_NAME} — ${SITE_TAGLINE}`,
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: `${SITE_NAME} — ${SITE_TAGLINE}`,
    description: SITE_DESCRIPTION,
    images: [absoluteUrl(SITE_SOCIAL_IMAGE_PATH)],
  },
  alternates: {
    canonical: "/",
    types: {
      "application/rss+xml": [
        { url: "/feed.xml", title: `${SITE_NAME} — Últimas notícias` },
      ],
    },
  },
};

export default async function SiteLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const [categories, settings] = await Promise.all([
    getCategories(),
    getSettings(),
  ]);

  return (
    <html
      lang="pt-BR"
      className={`${sora.variable} ${merriweather.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        <Header categories={categories} settings={settings} />
        <main className="flex-1">{children}</main>
        <Footer categories={categories} settings={settings} />
        <CookieConsent />
        <Analytics />
      </body>
    </html>
  );
}
