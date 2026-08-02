import type { MetadataRoute } from "next";
import { SITE_DESCRIPTION, SITE_NAME, SITE_SLOGAN } from "@/lib/site";

// Manifesto do app: permite instalar o portal na tela inicial, com o selo da
// marca como ícone (versão ícone do manual de identidade visual).
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: `${SITE_NAME} — ${SITE_SLOGAN}`,
    short_name: SITE_NAME,
    description: SITE_DESCRIPTION,
    start_url: "/",
    display: "standalone",
    background_color: "#ffffff",
    theme_color: "#cc2600",
    lang: "pt-BR",
    icons: [
      {
        src: "/brand/poderse-selo-192.png",
        sizes: "192x192",
        type: "image/png",
        purpose: "any",
      },
      {
        src: "/brand/poderse-selo-512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "any",
      },
    ],
  };
}
