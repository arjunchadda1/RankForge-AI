import { Module } from "@nestjs/common";

import { AiController } from "./ai.controller";
import { AiService } from "./ai.service";
import { OpenAiProvider } from "./providers/openai.provider";
import { AiUsageTrackerService } from "./trackers/ai-usage-tracker.service";

@Module({
  providers: [AiService, OpenAiProvider, AiUsageTrackerService],
  controllers: [AiController],
  exports: [AiService]
})
export class AiModule {}
