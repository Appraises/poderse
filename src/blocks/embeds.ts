import type { Block } from "payload";

// Blocos inseríveis no corpo da matéria. São campos tipados, não HTML colado:
// o repórter informa a URL e o portal monta o embed a partir de um domínio
// conhecido, fechando o vetor de XSS por conteúdo editorial.

export const YouTubeBlock: Block = {
  slug: "youtubeEmbed",
  labels: { singular: "Vídeo do YouTube", plural: "Vídeos do YouTube" },
  fields: [
    {
      name: "url",
      label: "URL do vídeo",
      type: "text",
      required: true,
      admin: {
        description:
          "Cole o link do YouTube (youtube.com/watch, youtu.be, /shorts ou /live).",
      },
    },
    {
      name: "caption",
      label: "Legenda",
      type: "text",
    },
  ],
};

export const SocialEmbedBlock: Block = {
  slug: "socialEmbed",
  labels: { singular: "Post de rede social", plural: "Posts de rede social" },
  fields: [
    {
      name: "url",
      label: "URL do post",
      type: "text",
      required: true,
      admin: {
        description:
          "Link de um post do X/Twitter ou do Instagram. Outros domínios não são aceitos.",
      },
    },
    {
      name: "caption",
      label: "Contexto (opcional)",
      type: "text",
    },
  ],
};

export const PullQuoteBlock: Block = {
  slug: "pullQuote",
  labels: { singular: "Destaque (olho)", plural: "Destaques" },
  fields: [
    {
      name: "quote",
      label: "Frase em destaque",
      type: "textarea",
      required: true,
    },
    {
      name: "attribution",
      label: "Atribuição",
      type: "text",
      admin: { description: "Quem disse. Ex.: “Marcos Teles, governador”." },
    },
  ],
};

export const GalleryBlock: Block = {
  slug: "gallery",
  labels: { singular: "Galeria de fotos", plural: "Galerias de fotos" },
  fields: [
    {
      name: "images",
      label: "Imagens",
      type: "array",
      minRows: 2,
      required: true,
      fields: [
        {
          name: "image",
          label: "Foto",
          type: "upload",
          relationTo: "media",
          required: true,
        },
      ],
    },
    {
      name: "caption",
      label: "Legenda da galeria",
      type: "text",
    },
  ],
};

export const embedBlocks: Block[] = [
  YouTubeBlock,
  SocialEmbedBlock,
  PullQuoteBlock,
  GalleryBlock,
];
