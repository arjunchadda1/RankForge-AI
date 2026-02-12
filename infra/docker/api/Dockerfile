FROM node:22-alpine AS builder

RUN corepack enable
WORKDIR /app

COPY package.json pnpm-workspace.yaml tsconfig.base.json ./
COPY apps/api/package.json apps/api/package.json
COPY apps/web/package.json apps/web/package.json
COPY packages/ui/package.json packages/ui/package.json
COPY packages/types/package.json packages/types/package.json
COPY packages/config/package.json packages/config/package.json

RUN pnpm install --no-frozen-lockfile

COPY . .

RUN pnpm --filter @rankforge/api prisma:generate && pnpm --filter @rankforge/api build

FROM node:22-alpine AS runner

RUN corepack enable
WORKDIR /app

COPY --from=builder /app /app

EXPOSE 4000

CMD ["sh", "-c", "pnpm --filter @rankforge/api prisma:migrate && pnpm --filter @rankforge/api prisma:seed && pnpm --filter @rankforge/api start"]
