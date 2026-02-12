# RankForge AI

Production-ready monorepo baseline for an AI SEO Content Suite SaaS.

## Stack

- **Web**: Next.js 14 (App Router), TypeScript, TailwindCSS, React Query, Zustand
- **API**: NestJS, TypeScript, Prisma, PostgreSQL, Redis, BullMQ, Stripe, OpenAI
- **Infra**: Docker Compose, environment-based config, AWS-ready containerization

## Monorepo Layout

```text
apps/
  web/       # Next.js frontend
  api/       # NestJS backend + Prisma schema
packages/
  ui/        # shared UI primitives
  types/     # shared TS contracts
  config/    # shared tool config placeholders
infra/
  docker/    # dockerfiles and service configs
```

## Implemented Baseline

- Modular NestJS API:
  - `auth`, `users`, `organizations`, `billing`, `projects`, `keywords`, `serp`, `ai`, `articles`, `scoring`, `admin`
- Prisma data model with all requested entities:
  - `User`, `Organization`, `OrganizationMember`, `Plan`, `Subscription`, `Project`, `Keyword`, `SerpResult`,
    `ContentBrief`, `Article`, `ContentScore`, `AIUsageLog`, `InternalLink`, `RefreshToken`
- JWT auth + refresh token rotation
- Multi-tenant org scoping via `organizationId` across resources
- BullMQ queues and processors:
  - SERP -> AI generation -> scoring pipeline
- Stripe service and webhook handlers
- Next.js pages:
  - Landing, login/register, dashboard, projects, keyword detail, article editor, billing, admin
- Docker setup for Postgres/Redis/API/Web

## Prerequisites

- Node.js 22+
- pnpm 10+
- Docker + Docker Compose (for Postgres/Redis and optional app containers)

## Local Setup

1. **Copy env file**

```bash
cp .env.example .env
```

2. **Install dependencies**

```bash
pnpm install
```

3. **Start infrastructure**

```bash
docker compose up -d postgres redis
```

4. **Generate Prisma client + run migrations + seed plans**

```bash
pnpm --filter @rankforge/api prisma:generate
pnpm --filter @rankforge/api prisma:migrate
pnpm --filter @rankforge/api prisma:seed
```

5. **Run apps**

```bash
pnpm dev
```

- Web: `http://localhost:3000`
- API: `http://localhost:4000/api/v1`
- API health: `http://localhost:4000/api/v1/health`
- Web health: `http://localhost:3000/api/health`

## Build and Verification

```bash
pnpm build
pnpm --filter @rankforge/api prisma:validate
```

## Useful Commands

```bash
pnpm dev:web
pnpm dev:api
pnpm docker:up
pnpm docker:down
```

## Notes

- If `OPENAI_API_KEY` or Google CSE credentials are missing, the system falls back to deterministic mock outputs for local development.
- Stripe webhook verification is enabled when `STRIPE_WEBHOOK_SECRET` is set.
- Ensure `DATABASE_URL` points to PostgreSQL and `REDIS_URL` points to Redis in your `.env`.
