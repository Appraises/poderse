import type { MetadataRoute } from "next";
import { absoluteUrl } from "@/lib/site";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: ["/admin", "/api", "/busca"],
      },
    ],
    // O índice cobre os sitemaps paginados de matérias e o de notícias.
    sitemap: [absoluteUrl("/sitemap-index.xml")],
  };
}
