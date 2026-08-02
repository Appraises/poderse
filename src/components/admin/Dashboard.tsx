import type { CollectionSlug, Payload, ServerProps, Where } from "payload";
import {
  getEditorialMetricsSummary,
  sourceLabel,
  type EditorialMetricsSummary,
  type MetricRankingItem,
} from "@/lib/articleMetrics";
import {
  getEditorialKanbanData,
  getUnreadEditorialNotifications,
  type EditorialKanbanColumn,
  type EditorialNotificationItem,
} from "@/lib/editorialWorkflow";
import type {
  WriterDashboardArticle,
  WriterDashboardData,
} from "@/lib/writerDashboard";
import {
  getWriterDashboardData,
  shouldShowCompactWriterBlock,
  shouldUsePersonalWriterHome,
} from "@/lib/writerDashboard";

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

type WriterListKind = "continue" | "edit";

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

function formatDate(value?: string | null) {
  if (!value) return "sem data";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "sem data";
  return new Intl.DateTimeFormat("pt-BR", {
    day: "2-digit",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
}

function writerStats(data: WriterDashboardData): CountItem[] {
  return [
    {
      label: "Rascunhos",
      value: formatNumber(data.counts.drafts),
      detail: "para continuar",
    },
    {
      label: "Em revisão",
      value: formatNumber(data.counts.review),
      detail: "aguardando editor",
    },
    {
      label: "Publicadas",
      value: formatNumber(data.counts.published),
      detail: "no ar ou agendadas",
    },
    {
      label: "Views totais",
      value: formatNumber(data.counts.totalViews),
      detail: "contador acumulado",
    },
    {
      label: "Views 7 dias",
      value: formatNumber(data.counts.views7),
      detail: `${formatTrend(data.counts.trend7)} vs. período anterior`,
    },
    {
      label: "Views 30 dias",
      value: formatNumber(data.counts.views30),
      detail: `${formatTrend(data.counts.trend30)} vs. período anterior`,
    },
  ];
}

function formatTrend(value: number) {
  if (value > 0) return `+${formatNumber(value)}%`;
  if (value < 0) return `${formatNumber(value)}%`;
  return "0%";
}

function formatPercent(value: number) {
  return `${formatNumber(value)}%`;
}

function WriterEmptyState({
  hasAuthor,
  compact,
}: {
  hasAuthor: boolean;
  compact?: boolean;
}) {
  if (!hasAuthor) {
    return (
      <section className="pse-writer__empty">
        <p className="pse-dashboard__eyebrow">Perfil pendente</p>
        <h2>Seu usuário ainda não tem perfil de autor vinculado</h2>
        <p>
          Peça para um administrador vincular seu login a um Autor. Depois disso
          suas matérias, rascunhos e visualizações aparecem aqui.
        </p>
      </section>
    );
  }

  return (
    <section className="pse-writer__empty">
      <p className="pse-dashboard__eyebrow">Primeiro texto</p>
      <h2>Você ainda não tem matérias cadastradas</h2>
      <p>Comece uma nova matéria para ela aparecer neste painel.</p>
      {!compact && (
        <a
          className="pse-dashboard__action pse-dashboard__action--primary"
          href={`${admin}/collections/articles/create`}
        >
          Nova matéria
        </a>
      )}
    </section>
  );
}

function WriterArticleList({
  emptyLabel,
  items,
  kind = "edit",
  metric = "total",
  title,
}: {
  emptyLabel: string;
  items: WriterDashboardArticle[];
  kind?: WriterListKind;
  metric?: "recent" | "total";
  title: string;
}) {
  return (
    <article className="pse-writer__panel">
      <h2>{title}</h2>
      {items.length === 0 ? (
        <p className="pse-writer__muted">{emptyLabel}</p>
      ) : (
        <ul className="pse-writer__article-list">
          {items.map((item) => (
            <li className="pse-writer__article" key={item.id}>
              <div>
                <strong>{item.title}</strong>
                <span>
                  {item.statusLabel} · {formatDate(item.updatedAt)}
                </span>
              </div>
              <div className="pse-writer__article-side">
                <span>
                  {formatNumber(metric === "recent" ? item.recentViews : item.views)}{" "}
                  {metric === "recent" ? "views 30d" : "views"}
                </span>
                <a href={item.editHref}>
                  {kind === "continue" ? "Continuar" : "Editar"}
                </a>
                {item.publicHref && (
                  <a href={item.publicHref} target="_blank">
                    Abrir
                  </a>
                )}
              </div>
            </li>
          ))}
        </ul>
      )}
    </article>
  );
}

function WriterDashboardContent({
  compact = false,
  data,
}: {
  compact?: boolean;
  data: WriterDashboardData;
}) {
  const hasArticles =
    data.continueItems.length > 0 ||
    data.recentPublished.length > 0 ||
    data.mostViewed.length > 0 ||
    data.counts.drafts > 0 ||
    data.counts.review > 0 ||
    data.counts.published > 0;

  return (
    <section
      aria-label="Minha produção"
      className={compact ? "pse-writer pse-writer--compact" : "pse-writer"}
    >
      <div className="pse-writer__header">
        <div>
          <p className="pse-dashboard__eyebrow">Minha produção</p>
          <h2>Seus textos no portal</h2>
        </div>
        {!compact && data.hasAuthor && (
          <a
            className="pse-dashboard__action pse-dashboard__action--primary"
            href={`${admin}/collections/articles/create`}
          >
            Nova matéria
          </a>
        )}
      </div>

      {!hasArticles ? (
        <WriterEmptyState compact={compact} hasAuthor={data.hasAuthor} />
      ) : (
        <>
          <section className="pse-dashboard__stats" aria-label="Resumo pessoal">
            {writerStats(data).map((item) => (
              <article className="pse-dashboard__stat" key={item.label}>
                <span>{item.label}</span>
                <strong>{item.value}</strong>
                <small>{item.detail}</small>
              </article>
            ))}
          </section>

          <section className="pse-writer__insights" aria-label="Sinais de leitura">
            <article>
              <span>Tendência 7 dias</span>
              <strong>{formatTrend(data.counts.trend7)}</strong>
              <small>comparado aos 7 dias anteriores</small>
            </article>
            <article>
              <span>Origem principal</span>
              <strong>{data.topSourceLabel}</strong>
              <small>últimos 30 dias</small>
            </article>
            <article>
              <span>Leitura média</span>
              <strong>{formatPercent(data.counts.averageReadDepth)}</strong>
              <small>estimada por scroll depth</small>
            </article>
          </section>

          <section className="pse-writer__lists">
            <WriterArticleList
              emptyLabel="Nenhum rascunho ou texto em revisão."
              items={data.continueItems}
              kind="continue"
              title="Continuar escrevendo"
            />
            <WriterArticleList
              emptyLabel="Nenhuma matéria publicada ainda."
              items={data.recentPublished}
              title="Publicadas recentes"
            />
            {!compact && (
              <WriterArticleList
                emptyLabel="As visualizações aparecem aqui quando as matérias forem lidas."
                items={data.mostViewedRecent}
                metric="recent"
                title="Mais vistas em 30 dias"
              />
            )}
          </section>
        </>
      )}
    </section>
  );
}

function MetricRankingList({
  emptyLabel,
  items,
  title,
}: {
  emptyLabel: string;
  items: MetricRankingItem[];
  title: string;
}) {
  return (
    <article className="pse-editorial-metrics__panel">
      <h2>{title}</h2>
      {items.length === 0 ? (
        <p className="pse-writer__muted">{emptyLabel}</p>
      ) : (
        <ol>
          {items.map((item) => (
            <li key={item.key}>
              <span>{item.label}</span>
              <strong>{formatNumber(item.views)}</strong>
            </li>
          ))}
        </ol>
      )}
    </article>
  );
}

function EditorialMetricsBlock({ data }: { data: EditorialMetricsSummary }) {
  return (
    <section className="pse-editorial-metrics" aria-label="Métricas editoriais">
      <div className="pse-editorial-metrics__header">
        <div>
          <p className="pse-dashboard__eyebrow">Audiência editorial</p>
          <h2>Desempenho recente</h2>
        </div>
        <div>
          <strong>{formatNumber(data.views30)}</strong>
          <span>views em 30 dias</span>
        </div>
      </div>

      <div className="pse-editorial-metrics__summary">
        <article>
          <span>Views 7 dias</span>
          <strong>{formatNumber(data.views7)}</strong>
          <small>{formatTrend(data.trend7)} vs. período anterior</small>
        </article>
        <article>
          <span>Origem principal</span>
          <strong>
            {data.topSource === "none" ? "Sem dados" : sourceLabel(data.topSource)}
          </strong>
          <small>últimos 30 dias</small>
        </article>
        <article>
          <span>Leitura média</span>
          <strong>{formatPercent(data.averageReadDepth)}</strong>
          <small>estimada por scroll depth</small>
        </article>
      </div>

      <div className="pse-editorial-metrics__rankings">
        <MetricRankingList
          emptyLabel="Sem dados de autores ainda."
          items={data.topAuthors}
          title="Autores"
        />
        <MetricRankingList
          emptyLabel="Sem dados de editorias ainda."
          items={data.topCategories}
          title="Editorias"
        />
        <MetricRankingList
          emptyLabel="Sem dados de origem ainda."
          items={data.topSources}
          title="Origem"
        />
      </div>
    </section>
  );
}

function EditorialInbox({ items }: { items: EditorialNotificationItem[] }) {
  return (
    <section className="pse-editorial-inbox" aria-label="Notificações internas">
      <div className="pse-dashboard__section-head">
        <div>
          <p className="pse-dashboard__eyebrow">Redação</p>
          <h2>Pendências recentes</h2>
        </div>
        <a href={`${admin}/collections/editorial-notifications`}>Ver todas</a>
      </div>
      {items.length === 0 ? (
        <p className="pse-writer__muted">Nenhuma notificação pendente.</p>
      ) : (
        <ul>
          {items.map((item) => (
            <li key={item.id}>
              <div>
                <strong>{item.title}</strong>
                <span>{item.message}</span>
                <small>{formatDate(item.createdAt)}</small>
              </div>
              {item.actionHref && <a href={item.actionHref}>Abrir</a>}
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

function EditorialKanban({ columns }: { columns: EditorialKanbanColumn[] }) {
  return (
    <section
      id="redacao-kanban"
      className="pse-editorial-kanban"
      aria-label="Kanban editorial"
    >
      <div className="pse-dashboard__section-head">
        <div>
          <p className="pse-dashboard__eyebrow">Fluxo de pauta</p>
          <h2>Kanban editorial</h2>
        </div>
        <a href={`${admin}/collections/articles/create`}>Nova matéria</a>
      </div>
      <div className="pse-editorial-kanban__columns">
        {columns.map((column) => (
          <article className="pse-editorial-kanban__column" key={column.status}>
            <h3>
              <span>{column.label}</span>
              <strong>{formatNumber(column.cards.length)}</strong>
            </h3>
            {column.cards.length === 0 ? (
              <p className="pse-writer__muted">Nada por aqui.</p>
            ) : (
              <ul>
                {column.cards.slice(0, 6).map((card) => (
                  <li key={card.id}>
                    <strong>{card.title}</strong>
                    <span>
                      {card.author} · {card.category}
                    </span>
                    <small>Atualizada {formatDate(card.updatedAt)}</small>
                    <a href={card.editHref}>Editar</a>
                  </li>
                ))}
              </ul>
            )}
          </article>
        ))}
      </div>
    </section>
  );
}

export default async function Dashboard({ payload, user }: ServerProps) {
  const userName =
    typeof user?.name === "string"
      ? user.name
      : typeof user?.email === "string"
        ? user.email
        : "Equipe";

  const usePersonalWriterHome = shouldUsePersonalWriterHome(user);
  const showCompactWriterBlock = shouldShowCompactWriterBlock(user);
  const writerData =
    usePersonalWriterHome || showCompactWriterBlock
      ? await getWriterDashboardData(payload, user)
      : null;
  const personalNotifications = usePersonalWriterHome
    ? await getUnreadEditorialNotifications(payload, user)
    : [];
  const personalKanban = usePersonalWriterHome
    ? await getEditorialKanbanData(payload, user)
    : [];

  if (usePersonalWriterHome && writerData) {
    return (
      <main className="pse-dashboard pse-dashboard--writer">
        <section className="pse-dashboard__hero pse-dashboard__hero--writer">
          <div>
            <p className="pse-dashboard__eyebrow">PoderSE Admin</p>
            <h1>Minha produção</h1>
            <p>
              Olá, {userName}. Retome seus textos, acompanhe o que está em
              revisão e veja como suas matérias publicadas estão performando.
            </p>
          </div>
          <a
            className="pse-dashboard__site-link"
            href={`${admin}/collections/articles/create`}
          >
            Nova matéria
          </a>
        </section>

        <EditorialInbox items={personalNotifications} />
        <EditorialKanban columns={personalKanban} />
        <WriterDashboardContent data={writerData} />
      </main>
    );
  }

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
    editorialMetrics,
    editorialNotifications,
    editorialKanban,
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
    getEditorialMetricsSummary(payload),
    getUnreadEditorialNotifications(payload, user),
    getEditorialKanbanData(payload, user),
  ]);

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

      {showCompactWriterBlock && writerData && (
        <WriterDashboardContent compact data={writerData} />
      )}

      <section className="pse-dashboard__stats" aria-label="Resumo do portal">
        {counts.map((item) => (
          <article className="pse-dashboard__stat" key={item.label}>
            <span>{item.label}</span>
            <strong>{item.value}</strong>
            <small>{item.detail}</small>
          </article>
        ))}
      </section>

      <EditorialInbox items={editorialNotifications} />
      <EditorialKanban columns={editorialKanban} />

      <EditorialMetricsBlock data={editorialMetrics} />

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
