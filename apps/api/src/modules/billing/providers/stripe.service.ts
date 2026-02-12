import { Injectable, Logger } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { SubscriptionStatus } from "@prisma/client";
import Stripe from "stripe";

import { PrismaService } from "../../../database/prisma.service";

@Injectable()
export class StripeService {
  private readonly logger = new Logger(StripeService.name);
  private readonly stripe: Stripe;

  constructor(
    private readonly configService: ConfigService,
    private readonly prisma: PrismaService
  ) {
    this.stripe = new Stripe(this.configService.getOrThrow<string>("STRIPE_SECRET_KEY"));
  }

  async createCheckoutSession(params: {
    organizationId: string;
    priceId: string;
    successUrl: string;
    cancelUrl: string;
  }) {
    const customerId = await this.getOrCreateCustomer(params.organizationId);

    return this.stripe.checkout.sessions.create({
      mode: "subscription",
      customer: customerId,
      line_items: [{ price: params.priceId, quantity: 1 }],
      success_url: params.successUrl,
      cancel_url: params.cancelUrl,
      metadata: {
        organizationId: params.organizationId
      }
    });
  }

  createPortalSession(customerId: string, returnUrl: string) {
    return this.stripe.billingPortal.sessions.create({
      customer: customerId,
      return_url: returnUrl
    });
  }

  async getCurrentSubscription(organizationId: string) {
    return this.prisma.subscription.findFirst({
      where: {
        organizationId,
        deletedAt: null
      },
      include: {
        plan: true
      },
      orderBy: {
        createdAt: "desc"
      }
    });
  }

  async processWebhook(rawBody: Buffer, signature?: string) {
    const webhookSecret = this.configService.get<string>("STRIPE_WEBHOOK_SECRET");

    let event: Stripe.Event;
    if (webhookSecret && signature) {
      event = this.stripe.webhooks.constructEvent(rawBody, signature, webhookSecret);
    } else {
      event = JSON.parse(rawBody.toString("utf8")) as Stripe.Event;
    }

    switch (event.type) {
      case "checkout.session.completed":
        await this.handleCheckoutCompleted(event.data.object as Stripe.Checkout.Session);
        break;
      case "customer.subscription.updated":
      case "customer.subscription.deleted":
        await this.handleSubscriptionLifecycle(event.data.object as Stripe.Subscription);
        break;
      default:
        this.logger.debug(`Unhandled Stripe event: ${event.type}`);
    }

    return { received: true };
  }

  private async handleCheckoutCompleted(session: Stripe.Checkout.Session) {
    const organizationId = session.metadata?.organizationId;
    if (!organizationId || !session.subscription || !session.customer) {
      return;
    }

    const stripeSubscriptionId = typeof session.subscription === "string" ? session.subscription : session.subscription.id;
    const stripeCustomerId = typeof session.customer === "string" ? session.customer : session.customer.id;

    const subscription = await this.stripe.subscriptions.retrieve(stripeSubscriptionId);
    const stripePriceId = subscription.items.data[0]?.price.id;
    const plan = stripePriceId
      ? await this.prisma.plan.findFirst({
          where: {
            stripePriceId
          }
        })
      : null;

    if (!plan) {
      this.logger.warn(`No plan mapping found for Stripe price ${stripePriceId ?? "unknown"}`);
      return;
    }

    const period = this.extractSubscriptionPeriod(subscription);

    await this.prisma.subscription.upsert({
      where: {
        stripeSubscriptionId
      },
      update: {
        organizationId,
        planId: plan.id,
        stripeCustomerId,
        status: this.mapStripeStatus(subscription.status),
        currentPeriodStart: period.currentPeriodStart,
        currentPeriodEnd: period.currentPeriodEnd,
        cancelAtPeriodEnd: subscription.cancel_at_period_end,
        deletedAt: null
      },
      create: {
        organizationId,
        planId: plan.id,
        stripeCustomerId,
        stripeSubscriptionId,
        status: this.mapStripeStatus(subscription.status),
        currentPeriodStart: period.currentPeriodStart,
        currentPeriodEnd: period.currentPeriodEnd,
        cancelAtPeriodEnd: subscription.cancel_at_period_end
      }
    });
  }

  private async handleSubscriptionLifecycle(subscription: Stripe.Subscription) {
    const existing = await this.prisma.subscription.findFirst({
      where: {
        stripeSubscriptionId: subscription.id
      }
    });

    if (!existing) {
      return;
    }

    const period = this.extractSubscriptionPeriod(subscription);

    await this.prisma.subscription.update({
      where: {
        id: existing.id
      },
      data: {
        status: this.mapStripeStatus(subscription.status),
        currentPeriodStart: period.currentPeriodStart,
        currentPeriodEnd: period.currentPeriodEnd,
        cancelAtPeriodEnd: subscription.cancel_at_period_end,
        deletedAt: subscription.status === "canceled" ? new Date() : null
      }
    });
  }

  private mapStripeStatus(status: Stripe.Subscription.Status): SubscriptionStatus {
    switch (status) {
      case "active":
        return SubscriptionStatus.ACTIVE;
      case "trialing":
        return SubscriptionStatus.TRIALING;
      case "past_due":
        return SubscriptionStatus.PAST_DUE;
      case "incomplete":
        return SubscriptionStatus.INCOMPLETE;
      case "canceled":
      case "unpaid":
        return SubscriptionStatus.CANCELED;
      default:
        return SubscriptionStatus.INCOMPLETE;
    }
  }

  private extractSubscriptionPeriod(subscription: Stripe.Subscription | Stripe.Response<Stripe.Subscription>) {
    const raw = subscription as unknown as Record<string, unknown>;
    const startRaw = raw.current_period_start;
    const endRaw = raw.current_period_end;
    return {
      currentPeriodStart: typeof startRaw === "number" ? new Date(startRaw * 1000) : null,
      currentPeriodEnd: typeof endRaw === "number" ? new Date(endRaw * 1000) : null
    };
  }

  private async getOrCreateCustomer(organizationId: string) {
    const subscription = await this.prisma.subscription.findFirst({
      where: {
        organizationId,
        stripeCustomerId: {
          not: null
        }
      },
      orderBy: {
        createdAt: "desc"
      }
    });

    if (subscription?.stripeCustomerId) {
      return subscription.stripeCustomerId;
    }

    const organization = await this.prisma.organization.findUniqueOrThrow({
      where: { id: organizationId }
    });

    const customer = await this.stripe.customers.create({
      name: organization.name,
      metadata: {
        organizationId
      }
    });
    return customer.id;
  }
}
