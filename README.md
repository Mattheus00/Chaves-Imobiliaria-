# Chaves Imóveis

Sistema completo de imobiliária (site público + painel `/admin`), 100% local com Wrangler e pronto para deploy na Cloudflare.

## Stack

- Astro (SSR) + `@astrojs/cloudflare` + TypeScript estrito
- React islands (admin, galeria, animações)
- Tailwind CSS
- Motion (`motion`) com respeito a `prefers-reduced-motion`
- Cloudflare D1 (SQLite) + Drizzle ORM
- Cloudflare R2 (fotos)
- Validação com Zod
- Auth: PBKDF2 (WebCrypto) + sessões em cookie HttpOnly

## Identidade visual

Extraída de `design/tela.png` e do HTML de referência:

| Token        | Hex       | Uso                          |
|--------------|-----------|------------------------------|
| primary      | `#001737` | Header, footer, textos fortes|
| secondary    | `#d6b069` | Ouro (botões, acentos)       |
| accent       | `#a5782a` | Focus / destaque de UI       |
| background   | `#faf9f6` | Fundo do site                |
| texto        | `#515f70` | Texto secundário             |
| linha        | `#d9d9d5` | Bordas                       |

- Fontes: **Baskervville** (títulos) + **DM Sans** (corpo/UI)
- Logos em `design/` e `public/` (`logo.png`, `logo-seal.png`, favicon)

## Pré-requisitos

- Node.js 20+
- Conta Cloudflare (só para deploy remoto)

## Instalação (local)

```bash
npm install
cp .dev.vars.example .dev.vars
```

Preencha o e-mail e a senha do admin em `.dev.vars`. Defina um valor longo e aleatório para `CSRF_SECRET` antes de acessar o painel. Informe o WhatsApp oficial para habilitar o contato pelo site.

## Banco e seed (local)

O Wrangler simula D1 e R2 localmente automaticamente.

```bash
# aplica migrations no D1 local
npm run db:migrate:local

# cria 1 admin + 6 imóveis de exemplo
npm run db:seed
```

Entre no painel com o e-mail e a senha definidos no seu arquivo .dev.vars.

## Desenvolvimento

```bash
npm run dev
```

Abra `http://localhost:4321`

- Site: `/`
- Listagem: `/imoveis`
- Admin: `/admin` (login em `/admin/login`)

### Scripts

| Script                 | Descrição                          |
|------------------------|------------------------------------|
| `npm run dev`          | Dev server Astro + proxy D1/R2     |
| `npm run build`        | Build de produção                  |
| `npm run check`        | `astro check` (TypeScript)         |
| `npm run lint`         | ESLint (`web` ↛ `server`)          |
| `npm run db:generate`  | Gera migrations (Drizzle Kit)      |
| `npm run db:migrate:local`  | Migra D1 local                |
| `npm run db:migrate:remote` | Migra D1 remoto               |
| `npm run db:seed`      | Seed local (admin + imóveis)       |
| `npm run deploy`       | Build + `wrangler deploy`          |

## Upload de fotos

No admin, ao editar um imóvel:

1. Arraste ou selecione imagens (JPEG/PNG/WebP)
2. O browser comprime e converte para WebP (~1600px, qualidade 0.8)
3. A API valida tipo/tamanho (máx. 5 MB), autenticação e grava no R2
4. Fotos são servidas em `/media/[...key]` com cache longo + ETag

## Deploy na Cloudflare

### 1. Criar recursos

No dashboard Cloudflare (ou via CLI):

```bash
# D1
npx wrangler d1 create chaves-imoveis

# R2
npx wrangler r2 bucket create chaves-imoveis-photos

# KV (exigido pelo adapter Astro Cloudflare para Astro.session; o app usa sessões próprias no D1)
npx wrangler kv namespace create SESSION
```

Copie o `database_id` gerado para `wrangler.jsonc` (campo `d1_databases[0].database_id`) e o `id` do KV para `kv_namespaces[0].id`.

### 2. Secrets / variáveis

```bash
npx wrangler secret put CSRF_SECRET
npx wrangler secret put ADMIN_EMAIL
npx wrangler secret put ADMIN_PASSWORD
```

Variáveis públicas (também podem ir em `wrangler.jsonc` → `vars`):

```bash
npx wrangler secret put PUBLIC_WHATSAPP_NUMBER
npx wrangler secret put PUBLIC_SITE_URL
```

`PUBLIC_SITE_URL` deve ser a URL final (ex.: `https://chaves-imoveis.seu-usuario.workers.dev`).

### 3. Migrar e publicar

```bash
npm run db:migrate:remote
npm run deploy
```

Depois do primeiro deploy, rode o seed **remoto** se quiser dados iniciais (adapte o script ou execute SQL equivalente no D1 remoto). O seed padrão (`npm run db:seed`) aponta para o D1 **local**.

Para seed remoto manual:

```bash
# execute apenas com um seed gerado para este ambiente, em um banco vazio
npx wrangler d1 execute chaves-imoveis --remote --file=./scripts/seed.sql
```

### 4. Domínio customizado (opcional)

Em Workers & Pages → seu worker → Settings → Domains & Routes.

## Segurança

- Rotas `/admin/*` e `/api/admin/*` protegidas por middleware (exceto login)
- Sessão em cookie `HttpOnly` + `SameSite=Lax` (+ `Secure` em HTTPS)
- CSRF em mutações admin
- Rate limit simples no login (por IP)
- Entradas validadas com Zod no servidor

## Arquitetura em camadas

Separação clara entre **BACK** (`src/server`), **FRONT** (`src/web`) e **contratos** (`src/shared`).
As rotas em `src/pages` são finas: só ligam URL → módulo.

```
src/
  server/                 # BACK — não importa de /web
    config/env.ts         # bindings e helpers de contexto
    db/                   # client Drizzle + schema (1 arquivo/tabela)
    modules/
      auth/               # login, sessão, CSRF, rate-limit, PBKDF2
      properties/         # repository → service → schema Zod
      photos/             # upload, capa, ordem + FileStorage (R2)
    http/                 # AppError, json helpers, createHandler
  web/                    # FRONT — não importa de /server
    components/
      public/             # PropertyCard, Gallery, Header, Footer…
      admin/              # PropertyForm, PhotoUploader, Table…
      ui/                 # primitivos genéricos
    layouts/
    lib/
      api-client.ts       # único ponto de fetch para /api
      image/convert-to-webp.ts
      format.ts
    styles/
  shared/                 # DTOs e constantes (limites, status, tipos)
  pages/                  # rotas Astro + /api (sem regra de negócio)
  middleware.ts           # autenticação/sessão via auth module
migrations/               # SQL D1
design/                   # logos + referência visual
tools/                    # scripts de extração (fora do app)
public/                   # assets estáticos
scripts/seed.ts
```

Aliases TypeScript/Vite: `@server/*`, `@web/*`, `@shared/*`.
ESLint impede imports cruzados `web ↔ server`.

### Fluxo de dependência

`pages/api` → `service` → `repository` → `db`  
Nunca pular camada. Páginas e rotas **não** importam Drizzle nem o binding R2 direto.

### Exemplo: criar imóvel

1. `PropertyForm` (`web`) monta o payload e chama `apiClient.postJson("/api/admin/properties", …)`.
2. Middleware garante sessão admin + CSRF token em `locals`.
3. `pages/api/admin/properties/index.ts` valida CSRF, chama `createProperty(db, raw)`.
4. `properties.service` valida com Zod, gera slug único e chama o repository.
5. `properties.repository` faz o `insert` no D1 via Drizzle.
6. A rota devolve `{ id, slug }`; o form redireciona para a edição (upload de fotos).

### Upload de fotos

1. `PhotoUploader` converte cada arquivo com `convertToWebp` (full 1600px + thumb 480px, EXIF `from-image`).
2. Envia `photos` + `thumbs` (WebP) via `apiClient.postForm`.
3. `photos.validation` rejeita o que não for WebP real (content-type **e** magic bytes `RIFF….WEBP`), > 5 MB ou acima do limite por imóvel.
4. `photos.service` grava no R2 via `FileStorage` e registra metadados no D1.
