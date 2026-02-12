import { Body, Controller, Get, Post, UseGuards } from "@nestjs/common";

import { CurrentUser } from "../../common/decorators/current-user.decorator";
import { AuthenticatedUser } from "../../common/types/authenticated-user.type";
import { JwtAuthGuard } from "../auth/guards/jwt-auth.guard";
import { CreateCheckoutSessionDto } from "./dto/create-checkout-session.dto";
import { CreatePortalSessionDto } from "./dto/create-portal-session.dto";
import { BillingService } from "./billing.service";

@Controller("billing")
@UseGuards(JwtAuthGuard)
export class BillingController {
  constructor(private readonly billingService: BillingService) {}

  @Get("subscription")
  getSubscription(@CurrentUser() user: AuthenticatedUser) {
    return this.billingService.getCurrentSubscription(user.organizationId);
  }

  @Post("checkout-session")
  async createCheckoutSession(@CurrentUser() user: AuthenticatedUser, @Body() payload: CreateCheckoutSessionDto) {
    const session = await this.billingService.createCheckoutSession({
      organizationId: user.organizationId,
      priceId: payload.priceId,
      successUrl: payload.successUrl,
      cancelUrl: payload.cancelUrl
    });
    return { id: session.id, url: session.url };
  }

  @Post("portal-session")
  async createPortalSession(@Body() payload: CreatePortalSessionDto) {
    const session = await this.billingService.createPortalSession(payload.customerId, payload.returnUrl);
    return { url: session.url };
  }
}
