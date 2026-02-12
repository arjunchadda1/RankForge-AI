import { Module } from "@nestjs/common";

import { BillingController } from "./billing.controller";
import { BillingService } from "./billing.service";
import { StripeService } from "./providers/stripe.service";
import { StripeWebhookController } from "./webhooks/stripe-webhook.controller";

@Module({
  providers: [BillingService, StripeService],
  controllers: [BillingController, StripeWebhookController],
  exports: [BillingService]
})
export class BillingModule {}
