import path from "path";
import { fileURLToPath } from "url";
import type { CollectionConfig } from "payload";
import { canCreateMedia, canManageMedia, isAdmin } from "@/lib/access";

const dirname = path.dirname(fileURLToPath(import.meta.url));

export const Media: CollectionConfig = {
  slug: "media",
  labels: { singular: "Mídia", plural: "Mídias" },
  access: {
    read: () => true,
    create: canCreateMedia,
    update: canManageMedia,
    delete: isAdmin,
  },
  admin: {
    group: "Redação",
  },
  upload: {
    staticDir: path.resolve(dirname, "../../public/media"),
    mimeTypes: ["image/*"],
    // Ponto focal + tamanhos derivados para fotos reais (o Payload gera os
    // cortes; SVGs de placeholder passam sem redimensionar).
    focalPoint: true,
    adminThumbnail: "thumbnail",
    imageSizes: [
      { name: "thumbnail", width: 240, height: 160, position: "centre" },
      { name: "card", width: 640, height: 360, position: "centre" },
      { name: "hero", width: 1280, height: 720, position: "centre" },
    ],
  },
  fields: [
    {
      name: "alt",
      label: "Texto alternativo",
      type: "text",
      required: true,
    },
    {
      name: "caption",
      label: "Legenda",
      type: "text",
    },
    {
      name: "credit",
      label: "Crédito",
      type: "text",
    },
  ],
};
