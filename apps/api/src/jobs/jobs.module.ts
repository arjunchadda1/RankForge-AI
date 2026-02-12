import { BullModule } from "@nestjs/bullmq";
import { Module } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";

import { AI_GENERATION_QUEUE, SCORING_QUEUE, SERP_QUEUE } from "../common/constants/queues";
import { AiModule } from "../modules/ai/ai.module";
import { ScoringModule } from "../modules/scoring/scoring.module";
import { SerpModule } from "../modules/serp/serp.module";
import { AiProcessor } from "./processors/ai.processor";
import { ScoringProcessor } from "./processors/scoring.processor";
import { SerpProcessor } from "./processors/serp.processor";
import { QueueProducerService } from "./queues/queue-producer.service";

@Module({
  imports: [
    BullModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => {
        const redisUrl = new URL(configService.getOrThrow<string>("REDIS_URL"));
        return {
          connection: {
            host: redisUrl.hostname,
            port: Number(redisUrl.port || 6379),
            username: redisUrl.username || undefined,
            password: redisUrl.password || undefined,
            maxRetriesPerRequest: null
          }
        };
      }
    }),
    BullModule.registerQueue(
      { name: SERP_QUEUE },
      { name: AI_GENERATION_QUEUE },
      { name: SCORING_QUEUE }
    ),
    SerpModule,
    AiModule,
    ScoringModule
  ],
  providers: [SerpProcessor, AiProcessor, ScoringProcessor, QueueProducerService],
  exports: [BullModule, QueueProducerService]
})
export class JobsModule {}
