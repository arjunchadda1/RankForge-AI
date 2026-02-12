import { ForbiddenException, Injectable } from "@nestjs/common";
import { SubscriptionStatus } from "@prisma/client";

import { PrismaService } from "../../../database/prisma.service";

interface UsageCheckResult {
  planCode: string;
  monthlyLimit: number;
  usedThisMonth: number;
}

@Injectable()
export class AiUsageTrackerService {
  constructor(private readonly prisma: PrismaService) {}

  async enforceTokenQuota(organizationId: string, incomingTokens: number): Promise<UsageCheckResult> {
    const now = new Date();
    const monthStart = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1, 0, 0, 0));

    const subscription = await this.prisma.subscription.findFirst({
      where: {
        organizationId,
        deletedAt: null,
        status: {
          in: [SubscriptionStatus.ACTIVE, SubscriptionStatus.TRIALING]
        }
      },
      orderBy: {
        createdAt: "desc"
      },
      include: {
        plan: true
      }
    });

    const freePlan = await this.prisma.plan.findFirst({
      where: {
        code: "FREE"
      }
    });

    const plan = subscription?.plan ?? freePlan;
    if (!plan) {
      throw new ForbiddenException("No billing plan configured");
    }

    const aggregate = await this.prisma.aIUsageLog.aggregate({
      where: {
        organizationId,
        createdAt: {
          gte: monthStart
        }
      },
      _sum: {
        totalTokens: true
      }
    });

    const usedThisMonth = aggregate._sum.totalTokens ?? 0;
    if (usedThisMonth + incomingTokens > plan.aiTokenLimit) {
      throw new ForbiddenException("Monthly AI token quota exceeded");
    }

    return {
      planCode: plan.code,
      monthlyLimit: plan.aiTokenLimit,
      usedThisMonth
    };
  }

  async logUsage(params: {
    organizationId: string;
    userId?: string;
    module: string;
    model: string;
    promptTokens: number;
    completionTokens: number;
    requestId?: string;
    metadata?: unknown;
  }) {
    const totalTokens = params.promptTokens + params.completionTokens;
    const estimatedCostUsd = (totalTokens / 1000) * 0.0012;

    return this.prisma.aIUsageLog.create({
      data: {
        organizationId: params.organizationId,
        userId: params.userId,
        module: params.module,
        model: params.model,
        promptTokens: params.promptTokens,
        completionTokens: params.completionTokens,
        totalTokens,
        estimatedCostUsd,
        requestId: params.requestId,
        metadata: params.metadata as object | undefined
      }
    });
  }
}
