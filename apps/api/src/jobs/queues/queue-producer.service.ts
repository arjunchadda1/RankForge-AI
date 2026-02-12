import { InjectQueue } from "@nestjs/bullmq";
import { Injectable } from "@nestjs/common";
import { Queue } from "bullmq";

import { AI_GENERATION_QUEUE, SCORING_QUEUE, SERP_QUEUE } from "../../common/constants/queues";

@Injectable()
export class QueueProducerService {
  constructor(
    @InjectQueue(SERP_QUEUE) private readonly serpQueue: Queue,
    @InjectQueue(AI_GENERATION_QUEUE) private readonly aiQueue: Queue,
    @InjectQueue(SCORING_QUEUE) private readonly scoringQueue: Queue
  ) {}

  enqueueSerpAnalysis(keywordId: string, organizationId: string) {
    return this.serpQueue.add("analyze-keyword", { keywordId, organizationId });
  }

  enqueueAiGeneration(keywordId: string, organizationId: string) {
    return this.aiQueue.add("generate-content", { keywordId, organizationId });
  }

  enqueueScoring(keywordId: string, organizationId: string) {
    return this.scoringQueue.add("score-content", { keywordId, organizationId });
  }
}
