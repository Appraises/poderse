// Conteúdo de demonstração: pessoas e cargos são fictícios.
// Usado apenas pelo seed (src/seed.ts); o site lê do Payload.

export type AvatarClass =
  | "bg-brand"
  | "bg-neutral-800"
  | "bg-amber-700"
  | "bg-emerald-800";

export interface SeedAuthor {
  slug: string;
  name: string;
  role: string;
  bio: string;
  initials: string;
  avatarClass: AvatarClass;
  isColumnist: boolean;
  email?: string;
  /** Chamada da coluna exibida na home enquanto não há artigo publicado. */
  latestTitle?: string;
}

export const authors: SeedAuthor[] = [
  // --- Repórteres ---
  {
    slug: "camila-rezende",
    name: "Camila Rezende",
    role: "Repórter de Eleições",
    bio: "Cobre eleições, partidos e pesquisas de opinião em Sergipe. Na redação do PoderSE desde a fundação.",
    initials: "CR",
    avatarClass: "bg-brand",
    isColumnist: false,
    email: "camila.rezende@poderse.com.br",
  },
  {
    slug: "tiago-menezes",
    name: "Tiago Menezes",
    role: "Repórter de Governo",
    bio: "Acompanha o Poder Executivo estadual, obras e infraestrutura. Especialista em orçamento público.",
    initials: "TM",
    avatarClass: "bg-neutral-800",
    isColumnist: false,
    email: "tiago.menezes@poderse.com.br",
  },
  {
    slug: "joao-pedro-almeida",
    name: "João Pedro Almeida",
    role: "Repórter de Poder Legislativo",
    bio: "Cobre a Assembleia Legislativa, o Judiciário e o Ministério Público de Sergipe.",
    initials: "JA",
    avatarClass: "bg-emerald-800",
    isColumnist: false,
    email: "joao.almeida@poderse.com.br",
  },
  {
    slug: "renata-fontes",
    name: "Renata Fontes",
    role: "Repórter de Municípios",
    bio: "Acompanha prefeituras, economia e a gestão das cidades sergipanas.",
    initials: "RF",
    avatarClass: "bg-amber-700",
    isColumnist: false,
    email: "renata.fontes@poderse.com.br",
  },
  {
    slug: "redacao",
    name: "Da Redação",
    role: "Redação PoderSE",
    bio: "Conteúdo produzido coletivamente pela equipe de reportagem do PoderSE.",
    initials: "PS",
    avatarClass: "bg-neutral-800",
    isColumnist: false,
  },
  // --- Colunistas ---
  {
    slug: "helena-dantas",
    name: "Helena Dantas",
    role: "Colunista — Política estadual",
    bio: "Analista política com duas décadas cobrindo o poder em Sergipe. Escreve às terças e quintas sobre os movimentos do governo e da oposição.",
    initials: "HD",
    avatarClass: "bg-brand",
    isColumnist: true,
    latestTitle: "O preço do silêncio da base governista",
  },
  {
    slug: "otavio-salgado",
    name: "Otávio Salgado",
    role: "Colunista — Bastidores do poder",
    bio: "Repórter e colunista, revela os bastidores das articulações partidárias e das negociações de palanque no estado.",
    initials: "OS",
    avatarClass: "bg-neutral-800",
    isColumnist: true,
    latestTitle: "Quem ganha e quem perde com a janela partidária",
  },
  {
    slug: "mariana-leal",
    name: "Mariana Leal",
    role: "Colunista — Contas públicas",
    bio: "Jornalista de economia e contas públicas. Acompanha orçamento, tribunais de contas e o dinheiro das políticas estaduais.",
    initials: "ML",
    avatarClass: "bg-amber-700",
    isColumnist: true,
    latestTitle: "Royalties do gás: bonança com prazo de validade",
  },
  {
    slug: "chico-valadares",
    name: "Chico Valadares",
    role: "Colunista — Interior em foco",
    bio: "Do sertão à capital, escreve sobre a política dos municípios do interior sergipano e suas lideranças.",
    initials: "CV",
    avatarClass: "bg-emerald-800",
    isColumnist: true,
    latestTitle: "O sertão vota diferente da capital — de novo",
  },
];
