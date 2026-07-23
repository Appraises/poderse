# PoderSE — Política de Sergipe

Portal de notícias dedicado à política do estado de Sergipe: governo, ALESE, prefeituras, eleições, justiça e bastidores.

> Projeto em desenvolvimento. O conteúdo atual é de demonstração — pessoas, cargos e fatos citados são fictícios.

## Stack

- **Next.js 16** (App Router, Turbopack) + TypeScript + **Tailwind CSS v4**
- **Payload CMS 3** embutido (painel em `/admin`), banco **SQLite/libSQL** via `@payloadcms/db-sqlite`
- Rich text **Lexical**; uploads locais em `public/media` ou **S3/R2** (`@payloadcms/storage-s3`)
- Fluxo editorial: **rascunho/revisão/aprovação/publicação** com versões, **agendamento** (data futura só aparece na hora) e **pré-visualização de rascunho** no site (botão Preview do admin)
- Autoria sem fricção: **slug automático** a partir do título, **data de publicação** pré-preenchida
- **Configurações do site e home editáveis no painel** (Globals): redes sociais, contato, textos do rodapé, manchete, destaques, editorias da home e ticker
- **Páginas de tag** (`/tag/…`) e **campos de SEO por matéria** (meta título/descrição/imagem OG)
- **Imagens responsivas**: tamanhos derivados (thumb/card/hero) e ponto focal na Mídia
- **Papéis de acesso**: administrador, editor-chefe, editor, repórter, colunista e comercial
- **Autores e colunistas** (coleção `authors`) com páginas próprias em `/autor/…` e `/colunista/…`
- **Mais lidas por audiência real** (coleção `article-views`, contador por matéria)
- **Busca avançada** no corpo das matérias (`searchText`), por autor, editoria, tag, período e ordenação; páginas `/ultimas` e `/arquivo`
- **Newsletter** com double opt-in, descadastro por token, campanhas agendadas, entregas e **consentimento de cookies (LGPD)**
- **Publicidade interna** por campanhas, slots, datas e cliques/impressões, com coleção de métricas Google sincronizadas via AdSense Management API
- Páginas institucionais: Quem somos, Política editorial, Privacidade, Anuncie
- E-mail via SMTP (`@payloadcms/email-nodemailer`); analytics opcional (Plausible/GA) sob consentimento
- **Monitoramento** de erros com Sentry (inerte sem DSN) e **testes** (Vitest) + **CI** (GitHub Actions)
- SEO: sitemap, **sitemap de notícias (Google News)**, robots, RSS (`/feed.xml`), JSON-LD (`NewsArticle`, `BreadcrumbList`), OpenGraph/Twitter Cards

## Rodando localmente

```bash
cp .env.example .env   # ajuste os valores
npm install
npm run seed           # cria o banco com conteúdo de demonstração + usuário admin
npm run dev
```

- Site: http://localhost:3000
- Painel: http://localhost:3000/admin (credenciais definidas no `.env` antes do seed)

Para recomeçar do zero, apague `poderse.db` e rode `npm run seed` novamente.

## Estrutura

```
src/
├─ app/(site)/       # páginas públicas (home, notícia, editoria, busca, feed)
├─ app/(payload)/    # painel admin e API do Payload
├─ collections/      # coleções do CMS (Matérias, Autores, Editorias, Mídias, Audiência, Assinantes, Usuários)
├─ globals/          # configurações do site (redes sociais, contato, rodapé)
├─ components/       # componentes do portal
├─ data/             # conteúdo de demonstração usado pelo seed
├─ lib/content.ts    # camada de acesso a conteúdo (Local API do Payload)
└─ seed.ts           # popula o banco
```

## Scripts

| Comando | Descrição |
| --- | --- |
| `npm run dev` | servidor de desenvolvimento |
| `npm run build` / `npm start` | build e execução de produção |
| `npm run seed` | popula o banco (aborta se já houver matérias) |
| `npm test` | testes unitários (Vitest) |
| `npm run lint` | ESLint |
| `npm run generate:types` | regenera `src/payload-types.ts` após mudar coleções |
| `npm run generate:importmap` | regenera o import map do admin |
| `npm run check:generated` | garante que tipos/import map gerados estão commitados |
| `npm run migrate:create` / `npm run migrate` | cria e aplica migrações do Payload |

## Produção

Todas as integrações são ativadas por variáveis de ambiente (veja `.env.example`).
Sem elas, o projeto roda em modo local (SQLite + disco + e-mail no console).

Veja também o runbook em [`docs/PRODUCTION.md`](docs/PRODUCTION.md).

- **`PAYLOAD_SECRET`** — obrigatório; a aplicação não sobe em produção sem ele.
- **`PREVIEW_SECRET`** — protege o botão de pré-visualização de rascunho do admin.
- **Banco** — defina `DATABASE_URI` (`libsql://…`) e `DATABASE_AUTH_TOKEN` para Turso/libSQL, já que o SQLite em arquivo não persiste em hosts efêmeros.
- **Mídia** — em Vercel/containers, configure `S3_BUCKET` e credenciais (S3/R2) e `NEXT_PUBLIC_MEDIA_URL`; o disco local não persiste entre deploys.
- **E-mail** — configure `SMTP_*` para recuperação de senha do admin funcionar.
- **Analytics** — `NEXT_PUBLIC_PLAUSIBLE_DOMAIN` ou `NEXT_PUBLIC_GA_ID` (carregam só após consentimento).
- **Métricas Google de publicidade** — `GOOGLE_AD_METRICS_PROVIDER=adsense`, credenciais OAuth e `GOOGLE_AD_METRICS_CRON_SECRET` para sincronizar dados em `/ads/google-metrics/sync`.

Ao mudar de banco em produção, gere as migrações do Payload em vez de confiar no `push` automático do modo dev.

### Provisionamento (passo a passo)

O código já está pronto; falta criar as contas e preencher o `.env`.

**1. Banco — Turso (libSQL):**
```bash
# instale a CLI: https://docs.turso.tech/cli/installation
turso auth signup
turso db create poderse
turso db show poderse --url          # → DATABASE_URI (libsql://…)
turso db tokens create poderse       # → DATABASE_AUTH_TOKEN
```

**2. Mídia — Cloudflare R2 (compatível com S3):**
- Crie um bucket no painel da Cloudflare R2 e um API Token (Access Key + Secret).
- Ative o acesso público do bucket (ou um domínio custom) para obter a URL pública.
- Preencha: `S3_BUCKET`, `S3_ENDPOINT` (`https://<accountid>.r2.cloudflarestorage.com`), `S3_ACCESS_KEY_ID`, `S3_SECRET_ACCESS_KEY`, `S3_REGION=auto`, `NEXT_PUBLIC_MEDIA_URL` (URL pública).

**3. E-mail — Resend (SMTP):**
- Crie conta em resend.com, verifique o domínio e gere uma API key.
- Preencha: `SMTP_HOST=smtp.resend.com`, `SMTP_PORT=465`, `SMTP_SECURE=true`, `SMTP_USER=resend`, `SMTP_PASS=<api_key>`, `EMAIL_FROM=nao-responder@seu-dominio`.

**4. Monitoramento — Sentry:**
- Crie um projeto Next.js em sentry.io e copie o DSN.
- Preencha `NEXT_PUBLIC_SENTRY_DSN` (e `SENTRY_DSN`). Para upload de sourcemaps no build: `SENTRY_ORG`, `SENTRY_PROJECT`, `SENTRY_AUTH_TOKEN`.

**5. Primeiro deploy:**
- Configure as variáveis no host (Vercel/Railway/etc.), inclusive `PAYLOAD_SECRET` (gere com `openssl rand -base64 32`).
- Rode o seed uma vez apontando para o banco de produção, **ou** crie o primeiro usuário admin pelo painel `/admin`.
