import type { IconName } from "./NavIcons";

// Estrutura do menu do painel, separada do componente para poder ser testada.
//
// A ordem reflete a rotina de uma redação: o que se usa todo dia vem primeiro,
// administração por último. Os papéis aqui controlam apenas o que aparece —
// a autorização real vive nas regras de acesso das collections.

export interface NavItem {
  label: string;
  href: string;
  icon: IconName;
  hint?: string;
  /** Papéis que enxergam o item. Vazio/ausente = todos os que entram no painel. */
  roles?: string[];
}

export interface NavSection {
  label: string;
  icon: IconName;
  items: NavItem[];
}

const REDACAO = ["admin", "editor-chefe", "editor", "reporter", "colunista"];
const GESTAO = ["admin", "editor-chefe", "editor"];
const CHEFIA = ["admin", "editor-chefe"];
const COMERCIAL = ["admin", "comercial"];

export const NAV_SECTIONS: NavSection[] = [
  {
    label: "Redação",
    icon: "redacao",
    items: [
      {
        label: "Matérias",
        href: "/admin/collections/articles",
        icon: "materias",
        hint: "Escrever, revisar e publicar",
        roles: REDACAO,
      },
      {
        label: "Kanban editorial",
        href: "/admin#redacao-kanban",
        icon: "materias",
        hint: "Pauta, apuração, revisão e publicação",
        roles: REDACAO,
      },
      {
        label: "Notificações",
        href: "/admin/collections/editorial-notifications",
        icon: "notificacoes",
        hint: "Pendências e avisos internos",
        roles: REDACAO,
      },
      {
        label: "Histórico",
        href: "/admin/collections/editorial-events",
        icon: "grafico",
        hint: "Registro de mudanças editoriais",
        roles: GESTAO,
      },
      {
        label: "Última hora",
        href: "/admin/collections/breaking-news",
        icon: "ultimaHora",
        hint: "Chamadas da faixa vermelha",
        roles: REDACAO,
      },
      {
        label: "Mídias",
        href: "/admin/collections/media",
        icon: "midias",
        hint: "Fotos e imagens",
        roles: REDACAO,
      },
      {
        label: "Editorias",
        href: "/admin/collections/categories",
        icon: "editorias",
        hint: "Governo, ALESE, Eleições…",
        roles: GESTAO,
      },
      {
        label: "Tags",
        href: "/admin/collections/tags",
        icon: "busca",
        hint: "Temas canônicos e SEO",
        roles: GESTAO,
      },
      {
        label: "Autores",
        href: "/admin/collections/authors",
        icon: "autores",
        hint: "Assinaturas que aparecem no site",
        roles: GESTAO,
      },
    ],
  },
  {
    label: "Capa do site",
    icon: "capa",
    items: [
      {
        label: "Home",
        href: "/admin/globals/homepage",
        icon: "home",
        hint: "Manchete, destaques e editorias da capa",
        roles: REDACAO,
      },
      {
        label: "Configurações",
        href: "/admin/globals/settings",
        icon: "config",
        hint: "Redes sociais, contato e rodapé",
        roles: CHEFIA,
      },
    ],
  },
  {
    label: "Audiência",
    icon: "audiencia",
    items: [
      {
        label: "Mais lidas",
        href: "/admin/collections/article-views",
        icon: "grafico",
        hint: "Visualizações por matéria",
        roles: ["admin"],
      },
    ],
  },
  {
    label: "Newsletter",
    icon: "newsletter",
    items: [
      {
        label: "Assinantes",
        href: "/admin/collections/subscribers",
        icon: "assinantes",
        roles: ["admin"],
      },
      {
        label: "Campanhas",
        href: "/admin/collections/newsletter-campaigns",
        icon: "enviar",
        hint: "Preparar e enviar edições",
        roles: GESTAO,
      },
      {
        label: "Entregas",
        href: "/admin/collections/newsletter-deliveries",
        icon: "entregas",
        roles: GESTAO,
      },
    ],
  },
  {
    label: "Notificações",
    icon: "notificacoes",
    items: [
      {
        label: "Campanhas push",
        href: "/admin/collections/push-campaigns",
        icon: "enviar",
        hint: "Enviar alertas por segmento",
        roles: GESTAO,
      },
      {
        label: "Inscrições push",
        href: "/admin/collections/push-subscriptions",
        icon: "push",
        roles: ["admin"],
      },
    ],
  },
  {
    label: "Comercial",
    icon: "comercial",
    items: [
      {
        label: "Campanhas",
        href: "/admin/collections/ad-campaigns",
        icon: "anuncio",
        hint: "Anúncios do portal",
        roles: COMERCIAL,
      },
      {
        label: "Métricas",
        href: "/admin/collections/ad-metrics",
        icon: "grafico",
        hint: "Impressões e cliques",
        roles: COMERCIAL,
      },
      {
        label: "Métricas Google",
        href: "/admin/collections/google-ad-metrics",
        icon: "busca",
        roles: COMERCIAL,
      },
    ],
  },
  {
    label: "Administração",
    icon: "administracao",
    items: [
      {
        label: "Usuários",
        href: "/admin/collections/users",
        icon: "usuarios",
        hint: "Quem entra no painel",
        roles: ["admin"],
      },
    ],
  },
];

/** Remove itens fora do papel e seções que ficaram vazias. */
export function visibleSections(
  sections: NavSection[],
  role: string | undefined
): NavSection[] {
  return sections
    .map((section) => ({
      ...section,
      items: section.items.filter(
        (item) => !item.roles || (role ? item.roles.includes(role) : false)
      ),
    }))
    .filter((section) => section.items.length > 0);
}
