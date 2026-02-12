import { Controller, Headers, HttpCode, Post, Req } from "@nestjs/common";
import type { Request } from "express";

import { BillingService } from "../billing.service";

@Controller("billing/webhook")
export class StripeWebhookController {
  constructor(private readonly billingService: BillingService) {}

  @Post()
  @HttpCode(200)
  async handleStripeWebhook(@Req() request: Request & { rawBody?: Buffer }, @Headers("stripe-signature") signature?: string) {
    const rawBody = request.rawBody ?? Buffer.from(JSON.stringify(request.body ?? {}), "utf8");
    return this.billingService.processWebhook(rawBody, signature);
  }
}
