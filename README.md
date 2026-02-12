# RankForge AI

Production-ready AI SEO Content Suite SaaS monorepo scaffold.

## Folder Structure

```text
.
├── .github/
│   └── workflows/
├── apps/
│   ├── api/
│   │   ├── prisma/
│   │   │   ├── migrations/
│   │   │   └── seeds/
│   │   ├── src/
│   │   │   ├── common/
│   │   │   │   ├── constants/
│   │   │   │   ├── decorators/
│   │   │   │   ├── dto/
│   │   │   │   ├── exceptions/
│   │   │   │   ├── filters/
│   │   │   │   ├── guards/
│   │   │   │   ├── interceptors/
│   │   │   │   ├── middleware/
│   │   │   │   ├── pipes/
│   │   │   │   ├── utils/
│   │   │   │   └── validators/
│   │   │   ├── config/
│   │   │   ├── jobs/
│   │   │   │   ├── events/
│   │   │   │   ├── processors/
│   │   │   │   ├── queues/
│   │   │   │   └── workers/
│   │   │   └── modules/
│   │   │       ├── admin/
│   │   │       │   ├── dto/
│   │   │       │   └── reports/
│   │   │       ├── ai/
│   │   │       │   ├── dto/
│   │   │       │   ├── providers/
│   │   │       │   └── trackers/
│   │   │       ├── articles/
│   │   │       │   ├── dto/
│   │   │       │   └── repositories/
│   │   │       ├── auth/
│   │   │       │   ├── dto/
│   │   │       │   ├── guards/
│   │   │       │   ├── interfaces/
│   │   │       │   └── strategies/
│   │   │       ├── billing/
│   │   │       │   ├── dto/
│   │   │       │   ├── providers/
│   │   │       │   └── webhooks/
│   │   │       ├── keywords/
│   │   │       │   ├── dto/
│   │   │       │   └── repositories/
│   │   │       ├── organizations/
│   │   │       │   ├── dto/
│   │   │       │   ├── guards/
│   │   │       │   └── repositories/
│   │   │       ├── projects/
│   │   │       │   ├── dto/
│   │   │       │   └── repositories/
│   │   │       ├── scoring/
│   │   │       │   ├── dto/
│   │   │       │   └── engines/
│   │   │       ├── serp/
│   │   │       │   ├── clients/
│   │   │       │   ├── dto/
│   │   │       │   └── parsers/
│   │   │       └── users/
│   │   │           ├── dto/
│   │   │           └── repositories/
│   │   └── test/
│   │       ├── e2e/
│   │       └── integration/
│   └── web/
│       ├── app/
│       │   ├── (app)/
│       │   │   ├── admin/
│       │   │   ├── articles/
│       │   │   │   └── [articleId]/
│       │   │   ├── billing/
│       │   │   ├── dashboard/
│       │   │   ├── keywords/
│       │   │   │   └── [keywordId]/
│       │   │   └── projects/
│       │   │       └── [projectId]/
│       │   ├── (auth)/
│       │   │   ├── login/
│       │   │   └── register/
│       │   ├── (marketing)/
│       │   └── api/
│       │       └── health/
│       ├── components/
│       │   ├── admin/
│       │   ├── billing/
│       │   ├── dashboard/
│       │   ├── editor/
│       │   ├── keywords/
│       │   ├── layout/
│       │   ├── projects/
│       │   └── shared/
│       ├── lib/
│       │   ├── api/
│       │   ├── hooks/
│       │   ├── utils/
│       │   └── validators/
│       ├── public/
│       │   └── images/
│       ├── store/
│       ├── styles/
│       └── types/
├── docs/
│   ├── api/
│   ├── architecture/
│   └── runbooks/
├── infra/
│   └── docker/
│       ├── api/
│       ├── postgres/
│       ├── redis/
│       └── web/
├── packages/
│   ├── config/
│   │   ├── eslint/
│   │   ├── jest/
│   │   ├── tailwind/
│   │   └── typescript/
│   ├── types/
│   │   └── src/
│   │       ├── auth/
│   │       ├── billing/
│   │       ├── content/
│   │       ├── projects/
│   │       └── shared/
│   └── ui/
│       └── src/
│           ├── components/
│           │   ├── base/
│           │   ├── charts/
│           │   ├── feedback/
│           │   └── forms/
│           ├── lib/
│           └── styles/
└── scripts/
```