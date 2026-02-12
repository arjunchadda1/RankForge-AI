import { Injectable } from "@nestjs/common";
import { KeywordStatus } from "@prisma/client";

import { PrismaService } from "../../database/prisma.service";

@Injectable()
export class AdminService {
  constructor(private readonly prisma: PrismaService) {}

  async organizationDashboard(organizationId: string) {
    const [projects, keywords, articles, scores, aiUsage] = await Promise.all([
      this.prisma.project.count({ where: { organizationId, deletedAt: null } }),
      this.prisma.keyword.count({ where: { organizationId, deletedAt: null } }),
      this.prisma.article.count({ where: { organizationId, deletedAt: null } }),
      this.prisma.contentScore.findMany({
        where: { organizationId },
        select: { overall: true }
      }),
      this.prisma.aIUsageLog.aggregate({
        where: { organizationId },
        _sum: { totalTokens: true }
      })
    ]);

    const avgSeoScore = scores.length > 0 ? scores.reduce((acc, row) => acc + row.overall, 0) / scores.length : 0;

    return {
      projects,
      keywords,
      articles,
      avgSeoScore: Number(avgSeoScore.toFixed(2)),
      aiTokensUsed: aiUsage._sum.totalTokens ?? 0
    };
  }

  async platformDashboard() {
    const [organizations, users, queuedKeywords] = await Promise.all([
      this.prisma.organization.count({ where: { deletedAt: null } }),
      this.prisma.user.count({ where: { deletedAt: null } }),
      this.prisma.keyword.count({
        where: {
          status: {
            in: [KeywordStatus.PENDING, KeywordStatus.PROCESSING]
          },
          deletedAt: null
        }
      })
    ]);

    return {
      organizations,
      users,
      queuedKeywords
    };
  }
}
