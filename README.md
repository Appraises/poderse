# PoderSE — Política de Sergipe

Portal de notícias dedicado à política do estado de Sergipe: governo, ALESE, prefeituras, eleições, justiça e bastidores.

> Projeto em desenvolvimento. O conteúdo atual é de demonstração — pessoas, cargos e fatos citados são fictícios.

## Stack

- **Next.js 16** (App Router, Turbopack) + TypeScript + **Tailwind CSS v4**
- **Payload CMS 3** embutido (painel em `/admin`), banco **SQLite** via `@payloadcms/db-sqlite`
- Rich text **Lexical**, uploads locais em `public/media`
- SEO: sitemap, robots, RSS (`/feed.xml`), JSON-LD (`NewsArticle`, `BreadcrumbList`, `WebSite`), OpenGraph/Twitter Cards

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
├─ collections/      # coleções do CMS (Matérias, Editorias, Colunistas, Mídias, Usuários)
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
| `npm run lint` | ESLint |
| `npm run generate:types` | regenera `src/payload-types.ts` após mudar coleções |
| `npm run generate:importmap` | regenera o import map do admin |
