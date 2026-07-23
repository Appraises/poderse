# Runbook de produção

Este projeto já está preparado para rodar em produção, mas depende de serviços
externos configurados por variáveis de ambiente.

## Checklist obrigatório

1. Defina `PAYLOAD_SECRET`, `PREVIEW_SECRET`, `NEXT_PUBLIC_SITE_URL` e `NEWSLETTER_CRON_SECRET`.
2. Use banco remoto libSQL/Turso em `DATABASE_URI` e `DATABASE_AUTH_TOKEN`.
3. Configure storage persistente S3/R2 para mídia.
4. Configure SMTP para recuperação de senha e newsletter.
5. Configure Sentry e analytics, se usados.
6. Rode `npm run lint`, `npm test`, `npm run check:generated` e `npm run build`.

## Banco remoto e migrações

Em desenvolvimento, `DATABASE_URI=file:./poderse.db` é suficiente. Em produção,
use libSQL/Turso:

```bash
turso db create poderse
turso db show poderse --url
turso db tokens create poderse
```

Depois de alterar coleções/globals do Payload:

```bash
npm run generate:types
npm run generate:importmap
npm run migrate:create
npm run migrate:status
npm run migrate
```

Evite rodar `seed` em produção depois que houver conteúdo real.

## Storage S3/R2

Configure:

```env
S3_BUCKET=
S3_REGION=auto
S3_ENDPOINT=
S3_ACCESS_KEY_ID=
S3_SECRET_ACCESS_KEY=
S3_FORCE_PATH_STYLE=false
NEXT_PUBLIC_MEDIA_URL=
```

Em Cloudflare R2, ative uma URL pública ou domínio próprio para o bucket e use
essa URL em `NEXT_PUBLIC_MEDIA_URL`.

## SMTP e newsletter

Configure `SMTP_*`, `EMAIL_FROM` e `EMAIL_FROM_NAME`. A newsletter usa double
opt-in:

1. O usuário se cadastra e fica `pending`.
2. Recebe e-mail de confirmação.
3. A rota `/newsletter/confirmar/[token]` ativa o cadastro.
4. Todo envio inclui `/newsletter/descadastrar/[token]`.

Campanhas agendadas são enviadas por:

```http
POST /newsletter/enviar
x-newsletter-secret: <NEWSLETTER_CRON_SECRET>
```

Agende essa chamada no host de produção a cada 5 ou 10 minutos.

## Publicidade

O portal renderiza campanhas internas cadastradas em `Campanhas`.

Slots atuais:

- `home-leaderboard`
- `home-sidebar-rectangle`
- `article-leaderboard`
- `category-sidebar-rectangle`
- `listing-leaderboard`

Há métrica agregada diária em `Métricas de anúncios` para banners internos.
As métricas vindas do Google ficam em `Métricas Google`.

Primeira integração disponível: AdSense Management API. Configure:

```env
GOOGLE_AD_METRICS_PROVIDER=adsense
GOOGLE_AD_METRICS_CRON_SECRET=
GOOGLE_AD_METRICS_LOOKBACK_DAYS=7
GOOGLE_AD_METRICS_CURRENCY=BRL
GOOGLE_ADSENSE_ACCOUNT=accounts/pub-...
GOOGLE_ADS_CLIENT_ID=
GOOGLE_ADS_CLIENT_SECRET=
GOOGLE_ADS_REFRESH_TOKEN=
```

Agende a sincronização:

```http
POST /ads/google-metrics/sync
x-google-ad-metrics-secret: <GOOGLE_AD_METRICS_CRON_SECRET>
```

O corpo pode ser vazio, para sincronizar os últimos dias completos, ou manual:

```json
{ "startDate": "2026-07-01", "endDate": "2026-07-07" }
```

Para Google Ad Manager, mantenha campanhas com renderização `Reservado para
Google Ads`; o modelo `Métricas Google` já aceita a fonte `Google Ad Manager`,
e o próximo passo é trocar o coletor de AdSense pelo report runner do Ad Manager.

## Backups

Banco:

- Ative backup/replicação do provedor libSQL/Turso.
- Antes de migrações, faça snapshot/export.
- Documente o comando de restauração do provedor usado.

Mídia:

- Ative versionamento ou lifecycle no bucket R2/S3.
- Bloqueie exclusão pública.
- Faça backup de configuração do bucket e credenciais em cofre seguro.

## Sentry e analytics

Sentry:

```env
NEXT_PUBLIC_SENTRY_DSN=
SENTRY_DSN=
SENTRY_TRACES_SAMPLE_RATE=0.1
NEXT_PUBLIC_SENTRY_TRACES_SAMPLE_RATE=0.1
SENTRY_ORG=
SENTRY_PROJECT=
SENTRY_AUTH_TOKEN=
```

Analytics:

```env
NEXT_PUBLIC_PLAUSIBLE_DOMAIN=
NEXT_PUBLIC_PLAUSIBLE_SRC=https://plausible.io/js/script.js
NEXT_PUBLIC_GA_ID=
```

O script de analytics só carrega após consentimento de cookies.
