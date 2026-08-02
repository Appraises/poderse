import { absoluteUrl, SITE_DESCRIPTION, SITE_NAME, SITE_URL } from "./site";
import type { Author, Category, SiteSettings, Tag } from "./types";

type Crumb = { label: string; href?: string };

export function breadcrumbJsonLd(items: Crumb[]) {
  return {
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.label,
      item: absoluteUrl(item.href ?? SITE_URL),
    })),
  };
}

export function collectionPageJsonLd({
  description,
  name,
  path,
}: {
  description: string;
  name: string;
  path: string;
}) {
  return {
    "@type": "CollectionPage",
    "@id": `${absoluteUrl(path)}#collection`,
    name,
    description,
    url: absoluteUrl(path),
    isPartOf: { "@id": absoluteUrl("/#website") },
  };
}

export function profilePageJsonLd(author: Author, path: string) {
  return {
    "@type": "ProfilePage",
    "@id": `${absoluteUrl(path)}#profile`,
    name: author.name,
    description: author.bio ?? `${author.name} no ${SITE_NAME}.`,
    url: absoluteUrl(path),
    mainEntity: {
      "@type": "Person",
      name: author.name,
      jobTitle: author.role,
      url: absoluteUrl(path),
      image: author.photo?.src ? absoluteUrl(author.photo.src) : undefined,
    },
  };
}

export function tagDescription(tag: Pick<Tag, "name" | "description">): string {
  return tag.description ?? `Matérias marcadas com "${tag.name}" na cobertura política de Sergipe.`;
}

export function categoryDescription(category: Category): string {
  return (
    category.seoDescription ??
    category.description ??
    `Últimas notícias de ${category.name} na política de Sergipe.`
  );
}

function socialSameAs(settings?: SiteSettings): string[] | undefined {
  const links = settings
    ? [
        settings.social.instagram,
        settings.social.x,
        settings.social.youtube,
        settings.social.whatsapp,
      ]
    : [];
  const valid = links.filter((link): link is string => Boolean(link));
  return valid.length > 0 ? valid : undefined;
}

export function organizationJsonLd(settings?: SiteSettings) {
  return {
    "@type": "NewsMediaOrganization",
    "@id": absoluteUrl("/#organization"),
    name: SITE_NAME,
    url: absoluteUrl("/"),
    description: SITE_DESCRIPTION,
    logo: {
      "@type": "ImageObject",
      url: absoluteUrl("/brand/poderse-selo-512.png"),
    },
    areaServed: { "@type": "State", name: "Sergipe" },
    sameAs: socialSameAs(settings),
  };
}

export function websiteJsonLd() {
  return {
    "@type": "WebSite",
    "@id": absoluteUrl("/#website"),
    name: SITE_NAME,
    url: absoluteUrl("/"),
    publisher: { "@id": absoluteUrl("/#organization") },
    potentialAction: {
      "@type": "SearchAction",
      target: {
        "@type": "EntryPoint",
        urlTemplate: absoluteUrl("/busca?q={search_term_string}"),
      },
      "query-input": "required name=search_term_string",
    },
  };
}
