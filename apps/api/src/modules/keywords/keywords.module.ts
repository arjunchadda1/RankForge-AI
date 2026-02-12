import { Module } from "@nestjs/common";

import { JobsModule } from "../../jobs/jobs.module";
import { BillingModule } from "../billing/billing.module";
import { KeywordsController } from "./keywords.controller";
import { KeywordsService } from "./keywords.service";

@Module({
  imports: [JobsModule, BillingModule],
  providers: [KeywordsService],
  controllers: [KeywordsController],
  exports: [KeywordsService]
})
export class KeywordsModule {}
