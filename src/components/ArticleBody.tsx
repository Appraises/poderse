import Image from "next/image";
import {
  RichText,
  type JSXConvertersFunction,
} from "@payloadcms/richtext-lexical/react";
import { socialPost, youtubeEmbedUrl } from "@/lib/embeds";
import type { ArticleBody as ArticleBodyData } from "@/lib/types";

// Renderiza o corpo da matéria, incluindo os blocos de embed. Cada bloco é
// montado a partir de campos tipados — nada de HTML vindo do editor.

type MediaLike = { url?: string | null; alt?: string | null };
type GalleryItem = { image?: MediaLike | number | null };

function Figure({
  children,
  caption,
}: {
  children: React.ReactNode;
  caption?: string | null;
}) {
  return (
    <figure className="my-8">
      {children}
      {caption && (
        <figcaption className="mt-2 text-xs text-muted">{caption}</figcaption>
      )}
    </figure>
  );
}

function YouTube({ url, caption }: { url: string; caption?: string | null }) {
  const embed = youtubeEmbedUrl(url);
  if (!embed) return null;
  return (
    <Figure caption={caption}>
      <div className="relative aspect-video overflow-hidden bg-neutral-100">
        <iframe
          src={embed}
          title={caption || "Vídeo do YouTube"}
          allow="accelerometer; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          allowFullScreen
          loading="lazy"
          className="absolute inset-0 h-full w-full border-0"
        />
      </div>
    </Figure>
  );
}

// Widgets oficiais de X e Instagram exigem script de terceiro, o que conflita
// com o consentimento de cookies. Renderizamos um cartão de citação que leva
// ao post original — degradação que o próprio Twitter usa como fallback.
function SocialCard({ url, caption }: { url: string; caption?: string | null }) {
  const post = socialPost(url);
  if (!post) return null;
  const label = post.platform === "x" ? "Ver post no X" : "Ver post no Instagram";
  return (
    <Figure caption={caption}>
      <a
        href={post.url}
        target="_blank"
        rel="noopener noreferrer nofollow"
        className="block border border-rule border-l-4 border-l-brand px-4 py-3 no-underline transition-colors hover:border-brand"
      >
        <span className="text-[11px] font-bold uppercase tracking-widest text-brand">
          {post.platform === "x" ? "X (Twitter)" : "Instagram"}
        </span>
        <span className="mt-1 block break-all text-sm text-muted">
          {post.url}
        </span>
        <span className="mt-2 block text-sm font-bold">{label} →</span>
      </a>
    </Figure>
  );
}

function PullQuote({
  quote,
  attribution,
}: {
  quote: string;
  attribution?: string | null;
}) {
  return (
    <blockquote className="my-8 border-l-4 border-brand pl-5">
      <p className="font-serif text-xl italic leading-snug">“{quote}”</p>
      {attribution && (
        <cite className="mt-2 block text-xs font-bold uppercase tracking-widest not-italic text-muted">
          {attribution}
        </cite>
      )}
    </blockquote>
  );
}

function Gallery({
  images,
  caption,
}: {
  images: GalleryItem[];
  caption?: string | null;
}) {
  const usable = images
    .map((item) =>
      item.image && typeof item.image === "object" ? item.image : undefined
    )
    .filter((m): m is MediaLike => Boolean(m?.url));
  if (usable.length === 0) return null;

  return (
    <Figure caption={caption}>
      <div className="grid grid-cols-2 gap-2">
        {usable.map((media, i) => (
          <div
            key={media.url ?? i}
            className="relative aspect-[4/3] overflow-hidden bg-neutral-100"
          >
            <Image
              src={media.url as string}
              alt={media.alt ?? ""}
              fill
              sizes="(max-width: 768px) 50vw, 380px"
              className="object-cover"
            />
          </div>
        ))}
      </div>
    </Figure>
  );
}

// Os blocos são customizados, então os campos chegam sem tipo próprio; um
// alias local mantém o acesso explícito e legível.
type BlockArgs = { node: { fields: Record<string, unknown> } };

const converters: JSXConvertersFunction = ({ defaultConverters }) => ({
  ...defaultConverters,
  blocks: {
    youtubeEmbed: ({ node }: BlockArgs) => (
      <YouTube
        url={String(node.fields.url ?? "")}
        caption={node.fields.caption as string | undefined}
      />
    ),
    socialEmbed: ({ node }: BlockArgs) => (
      <SocialCard
        url={String(node.fields.url ?? "")}
        caption={node.fields.caption as string | undefined}
      />
    ),
    pullQuote: ({ node }: BlockArgs) => (
      <PullQuote
        quote={String(node.fields.quote ?? "")}
        attribution={node.fields.attribution as string | undefined}
      />
    ),
    gallery: ({ node }: BlockArgs) => (
      <Gallery
        images={(node.fields.images ?? []) as GalleryItem[]}
        caption={node.fields.caption as string | undefined}
      />
    ),
  },
});

export default function ArticleBody({ data }: { data: ArticleBodyData }) {
  return (
    <div className="rich-text">
      <RichText data={data} converters={converters} />
    </div>
  );
}
