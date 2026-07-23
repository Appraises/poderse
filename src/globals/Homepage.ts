import type { GlobalConfig } from "payload";
import { revalidatePath } from "next/cache";
import { isEditorialUser } from "@/lib/access";

function revalidateSite() {
  try {
    revalidatePath("/", "layout");
  } catch {
    // Outside a running Next server, e.g. seed.
  }
}

export const Homepage: GlobalConfig = {
  slug: "homepage",
  label: "Home",
  access: {
    read: () => true,
    update: isEditorialUser,
  },
  admin: {
    group: "Home e site",
  },
  hooks: {
    afterChange: [revalidateSite],
  },
  fields: [
    {
      type: "tabs",
      tabs: [
        {
          label: "Destaques",
          fields: [
            {
              name: "heroArticle",
              label: "Manchete principal",
              type: "relationship",
              relationTo: "articles",
            },
            {
              name: "heroRelated",
              label: "Chamadas ao lado da manchete",
              type: "relationship",
              relationTo: "articles",
              hasMany: true,
              maxRows: 3,
            },
            {
              name: "secondaryArticles",
              label: "Destaques secundários",
              type: "relationship",
              relationTo: "articles",
              hasMany: true,
              maxRows: 4,
            },
          ],
        },
        {
          label: "Editorias",
          fields: [
            {
              name: "sectionCategories",
              label: "Editorias exibidas na home",
              type: "relationship",
              relationTo: "categories",
              hasMany: true,
              admin: {
                description:
                  "A ordem escolhida aqui define a ordem dos blocos da home.",
              },
            },
          ],
        },
        {
          label: "Ticker",
          fields: [
            {
              name: "tickerMode",
              label: "Fonte do ticker",
              type: "select",
              defaultValue: "latest",
              options: [
                { label: "Últimas matérias", value: "latest" },
                { label: "Última hora manual", value: "breaking" },
              ],
            },
            {
              name: "tickerLimit",
              label: "Quantidade de itens",
              type: "number",
              defaultValue: 6,
              min: 1,
              max: 12,
            },
          ],
        },
      ],
    },
  ],
};
