# Dashboard MEI — Vinicius Feitosa

Painel web pessoal para acompanhar **clientes**, **contratos** e **pagamentos mensais** do MEI (SERVIÇOS EM TI). Hospedagem prevista no **Netlify**, com Postgres (ex.: Neon).

## Stack

- Next.js (App Router) + TypeScript + Tailwind
- Prisma + PostgreSQL
- Auth.js (Credentials) — usuário único admin
- Deploy: Netlify (`@netlify/plugin-nextjs`)

## Fase 1 (atual)

- Login
- Painel (recebido no mês, a receber, YTD)
- CRUD de clientes e contratos
- Grade de pagamentos mês a mês + marcar como recebido
- Perfil MEI

## Fases futuras

- **Fase 2:** projetos vinculados a contratos
- **Fase 3:** tarefas / checklist / progresso

## Setup local

1. Copie o ambiente:

```bash
cp .env.example .env
```

2. Configure no `.env`:

- `DATABASE_URL` — connection string Postgres
- `AUTH_SECRET` — `openssl rand -base64 32`
- `AUTH_URL` — `http://localhost:3000`
- `ADMIN_EMAIL` / `ADMIN_PASSWORD` — usados só no seed

3. Instale e prepare o banco:

```bash
npm install
npx prisma migrate dev --name init
npm run db:seed
npm run dev
```

Acesse `http://localhost:3000/login` com o e-mail/senha do seed.

## Deploy no Netlify

1. Crie um banco Postgres (recomendado: [Neon](https://neon.tech)).
2. No Netlify, conecte o repositório e defina:

| Variável | Exemplo |
|----------|---------|
| `DATABASE_URL` | `postgresql://...neon.tech/neondb?sslmode=require` |
| `AUTH_SECRET` | string longa aleatória |
| `AUTH_URL` | `https://seu-site.netlify.app` |
| `ADMIN_EMAIL` | seu e-mail (para seed local/CI) |
| `ADMIN_PASSWORD` | senha forte (só seed) |

3. Build command (já no `netlify.toml`): `npx prisma generate && npm run build`
4. Após o primeiro deploy, rode as migrations e o seed uma vez (máquina local apontando para o Neon ou job one-off):

```bash
DATABASE_URL="postgresql://..." npx prisma migrate deploy
DATABASE_URL="postgresql://..." ADMIN_EMAIL="..." ADMIN_PASSWORD="..." npm run db:seed
```

## Dados seedados

- MEI: VINICIUS ALVES FEITOSA — CNPJ `62.282.188/0001-65`
- Clientes: Viva Saúde, Evoluir
- Pagamentos conforme planilha 2026/2027
- **Recebido de fato:** Viva Saúde, janeiro–maio/2026 (R$ 2.000,00). Demais lançamentos ficam como **previsto**.

## Scripts

| Comando | Descrição |
|---------|-----------|
| `npm run dev` | Dev server |
| `npm run build` | Build produção |
| `npm run db:seed` | Popular dados iniciais |
| `npm run lint` | ESLint |
