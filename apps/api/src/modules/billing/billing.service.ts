import { ForbiddenException, Injectable } from "@nestjs/common";
import { SubscriptionStatus } from "@prisma/client";

import { PrismaService } from "../../database/prisma.service";
import { StripeService } from "./providers/stripe.service";

@Injectable()
export class BillingService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly stripeService: StripeService
  ) {}

  getCurrentSubscription(organizationId: string) {
    return this.stripeService.getCurrentSubscription(organizationId);
  }

  createCheckoutSession(params: {
    organizationId: string;
    priceId: string;
    successUrl: string;
    cancelUrl: string;
  }) {
    return this.stripeService.createCheckoutSession(params);
  }

  createPortalSession(customerId: string, returnUrl: string) {
    return this.stripeService.createPortalSession(customerId, returnUrl);
  }

  processWebhook(rawBody: Buffer, signature?: string) {
    return this.stripeService.processWebhook(rawBody, signature);
  }

  async enforceProjectLimit(organizationId: string) {
    const limit = await this.getPlanLimits(organizationId);
    if (limit.projectLimit < 0) {
      return;
    }

    const count = await this.prisma.project.count({
      where: {
        organizationId,
        deletedAt: null
      }
    });

    if (count >= limit.projectLimit) {
      throw new ForbiddenException("Project limit reached for current plan");
    }
  }

  async enforceKeywordLimit(organizationId: string) {
    const limit = await this.getPlanLimits(organizationId);
    if (limit.keywordLimit < 0) {
      return;
    }

    const count = await this.prisma.keyword.count({
      where: {
        organizationId,
        deletedAt: null
      }
    });

    if (count >= limit.keywordLimit) {
      throw new ForbiddenException("Keyword limit reached for current plan");
    }
  }

  private async getPlanLimits(organizationId: string) {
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
      where: { code: "FREE" }
    });

    const plan = subscription?.plan ?? freePlan;
    if (!plan) {
      throw new ForbiddenException("No plan configured in database");
    }

    return {
      projectLimit: plan.projectLimit,
      keywordLimit: plan.keywordLimit
    };
  }
}
