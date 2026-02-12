import { Module } from "@nestjs/common";

import { SerpController } from "./serp.controller";
import { SerpService } from "./serp.service";
import { GoogleCseClient } from "./clients/google-cse.client";

@Module({
  providers: [SerpService, GoogleCseClient],
  controllers: [SerpController],
  exports: [SerpService]
})
export class SerpModule {}
