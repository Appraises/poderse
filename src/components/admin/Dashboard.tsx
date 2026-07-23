import type { CollectionSlug, Payload, ServerProps, Where } from "payload";

type CountItem = {
  label: string;
  value: string;
  detail: string;
};

type ActionLink = {
  label: string;
  href: string;
  primary?: boolean;
};

type Workflow = {
  label: string;
  title: string;
  description: string;
  metric: string;
  metricLabel: string;
  links: ActionLink[];
};

const admin = "/admin";

async function safeCount(
  payload: Payload,
  collection: CollectionSlug,
  where?: Where
) {
  try {
    const result = await payload.count({ collection, where });
    return result.totalDocs;
  } catch {
    return 0;
  }
}

async function totalArticleViews(payload: Payload) {
  try {
    const result = await payload.find({
      collection: "article-views",
      depth: 0,
      limit: 1000,
      overrideAccess: true,
    });
    return result.docs.reduce(
      (total, doc) => total + (typeof doc.count === "number" ? doc.count : 0),
      0
    );
  } catch {
    return 0;
  }
}

function formatNumber(value: number) {
  return new Intl.NumberFormat("pt-BR").format(value);
}

async function googleAdMetricsSummary(payload: Payload) {
  const end = new Date();
  const start = new Date();
  start.setDate(end.getDate() - 7);
  const startDate = start.toISOString().slice(0, 10);

  try {
    const result = await payload.find({
      collection: "google-ad-metrics",
      depth: 0,
      limit: 1000,
      overrideAccess: true,
      where: { date: { greater_than_equal: startDate } },
    });
    return result.docs.reduce(
      (summary, doc) => ({
        impressions:
          summary.impressions +
          (typeof doc.impressions === "number" ? doc.impressions : 0),
        clicks:
          summary.clicks + (typeof doc.clicks === "number" ? doc.clicks : 0),
        earnings:
          summary.earnings +
          (typeof doc.estimatedEarnings === "number"
            ? doc.estimatedEarnings
            : 0),
        currency:
          typeof doc.currencyCode === "string" && doc.currencyCode
            ? doc.currencyCode
            : summary.currency,
      }),
      { impressions: 0, clicks: 0, earnings: 0, currency: "BRL" }
    );
  } catch {
    return { impressions: 0, clicks: 0, earnings: 0, currency: "BRL" };
  }
}

function formatCurrency(value: number, currency: string) {
  return new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency,
  }).format(value);
}

function initials(value?: string | null) {
  if (!value) return "PS";
  return value
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase();
}

export default async function Dashboard({ payload, user }: ServerProps) {
  const [
    allArticles,
    publishedArticles,
    reviewArticles,
    breakingNews,
    totalViews,
    activeSubscribers,
    activeCampaigns,
    googleAds,
    newsletterDrafts,
  ] = await Promise.all([
    safeCount(payload, "articles"),
    safeCount(payload, "articles", { _status: { equals: "published" } }),
    safeCount(payload, "articles", { editorialStatus: { equals: "review" } }),
    safeCount(payload, "breaking-news", { active: { equals: true } }),
    totalArticleViews(payload),
    safeCount(payload, "subscribers", { status: { equals: "active" } }),
    safeCount(payload, "ad-campaigns", { status: { equals: "active" } }),
    googleAdMetricsSummary(payload),
    safeCount(payload, "newsletter-campaigns", {
      status: { equals: "draft" },
    }),
  ]);

  const userName =
    typeof user?.name === "string"
      ? user.name
      : typeof user?.email === "string"
        ? user.email
        : "Equipe";

  const counts: CountItem[] = [
    {
      label: "Matérias",
      value: formatNumber(publishedArticles),
      detail: `${formatNumber(allArticles)} no total`,
    },
    {
      label: "Em revisão",
      value: formatNumber(reviewArticles),
      detail: "aguardando editor",
    },
    {
      label: "Audiência",
      value: formatNumber(totalViews),
      detail: "visualizações registradas",
    },
    {
      label: "Newsletter",
      value: formatNumber(activeSubscribers),
      detail: "assinantes ativos",
    },
  ];

  const workflows: Workflow[] = [
    {
      label: "Redação",
      title: "Publicar e revisar",
      description:
        "Crie matérias, acompanhe textos em revisão e mantenha autores, editorias e mídias organizados.",
      metric: formatNumber(reviewArticles),
      metricLabel: "em revisão",
      links: [
        {
          label: "Nova matéria",
          href: `${admin}/collections/articles/create`,
          primary: true,
        },
        { label: "Ver matérias", href: `${admin}/collections/articles` },
        { label: "Autores", href: `${admin}/collections/authors` },
        { label: "Mídias", href: `${admin}/collections/media` },
      ],
    },
    {
      label: "Home",
      title: "Destaques do site",
      description:
        "Controle a manchete, chamadas da capa, editorias exibidas e o ticker de últimas notícias.",
      metric: formatNumber(breakingNews),
      metricLabel: "últimas ativas",
      links: [
        {
          label: "Editar home",
          href: `${admin}/globals/homepage`,
          primary: true,
        },
        { label: "Última hora", href: `${admin}/collections/breaking-news` },
        { label: "Editorias", href: `${admin}/collections/categories` },
        { label: "Abrir site", href: "/" },
      ],
    },
    {
      label: "Audiência",
      title: "Desempenho das notícias",
      description:
        "Veja quais matérias puxam o bloco de mais lidas e acompanhe os contadores individuais.",
      metric: formatNumber(totalViews),
      metricLabel: "views",
      links: [
        {
          label: "Ver audiência",
          href: `${admin}/collections/article-views`,
          primary: true,
        },
        { label: "Matérias", href: `${admin}/collections/articles` },
      ],
    },
    {
      label: "Comercial",
      title: "Publicidade",
      description:
        "Cadastre campanhas internas, escolha posições e acompanhe impressões, cliques e receita sincronizada do Google.",
      metric:
        googleAds.earnings > 0
          ? formatCurrency(googleAds.earnings, googleAds.currency)
          : formatNumber(activeCampaigns),
      metricLabel:
        googleAds.earnings > 0 ? "Google 7 dias" : "campanhas ativas",
      links: [
        {
          label: "Nova campanha",
          href: `${admin}/collections/ad-campaigns/create`,
          primary: true,
        },
        { label: "Campanhas", href: `${admin}/collections/ad-campaigns` },
        { label: "Internas", href: `${admin}/collections/ad-metrics` },
        { label: "Google", href: `${admin}/collections/google-ad-metrics` },
      ],
    },
    {
      label: "Newsletter",
      title: "Relacionamento",
      description:
        "Prepare campanhas, acompanhe assinantes confirmados e consulte entregas de envio.",
      metric: formatNumber(newsletterDrafts),
      metricLabel: "rascunhos",
      links: [
        {
          label: "Nova campanha",
          href: `${admin}/collections/newsletter-campaigns/create`,
          primary: true,
        },
        { label: "Campanhas", href: `${admin}/collections/newsletter-campaigns` },
        { label: "Assinantes", href: `${admin}/collections/subscribers` },
        { label: "Entregas", href: `${admin}/collections/newsletter-deliveries` },
      ],
    },
    {
      label: "Administração",
      title: "Configurações",
      description:
        "Ajuste dados institucionais, redes sociais, contatos e permissões da equipe.",
      metric: initials(userName),
      metricLabel: "usuário atual",
      links: [
        {
          label: "Configurações do site",
          href: `${admin}/globals/settings`,
          primary: true,
        },
        { label: "Usuários", href: `${admin}/collections/users` },
      ],
    },
  ];

  return (
    <main className="pse-dashboard">
      <section className="pse-dashboard__hero">
        <div>
          <p className="pse-dashboard__eyebrow">PoderSE Admin</p>
          <h1>Painel de controle</h1>
          <p>
            Olá, {userName}. Comece pelos fluxos principais do portal ou use o
            menu lateral para tarefas específicas.
          </p>
        </div>
        <a className="pse-dashboard__site-link" href="/" target="_blank">
          Ver site
        </a>
      </section>

      <section className="pse-dashboard__stats" aria-label="Resumo do portal">
        {counts.map((item) => (
          <article className="pse-dashboard__stat" key={item.label}>
            <span>{item.label}</span>
            <strong>{item.value}</strong>
            <small>{item.detail}</small>
          </article>
        ))}
      </section>

      <section className="pse-dashboard__workflows">
        {workflows.map((workflow) => (
          <article className="pse-dashboard__workflow" key={workflow.title}>
            <div className="pse-dashboard__workflow-main">
              <p className="pse-dashboard__eyebrow">{workflow.label}</p>
              <h2>{workflow.title}</h2>
              <p>{workflow.description}</p>
            </div>
            <div className="pse-dashboard__workflow-side">
              <strong>{workflow.metric}</strong>
              <span>{workflow.metricLabel}</span>
            </div>
            <div className="pse-dashboard__actions">
              {workflow.links.map((link) => (
                <a
                  className={
                    link.primary
                      ? "pse-dashboard__action pse-dashboard__action--primary"
                      : "pse-dashboard__action"
                  }
                  href={link.href}
                  key={link.href}
                >
                  {link.label}
                </a>
              ))}
            </div>
          </article>
        ))}
      </section>
    </main>
  );
}
