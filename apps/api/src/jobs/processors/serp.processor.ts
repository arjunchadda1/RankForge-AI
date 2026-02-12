import { InjectQueue, Processor, WorkerHost } from "@nestjs/bullmq";
import { Logger } from "@nestjs/common";
import { Job, Queue } from "bullmq";

import { AI_GENERATION_QUEUE, SERP_QUEUE } from "../../common/constants/queues";
import { SerpService } from "../../modules/serp/serp.service";

interface AnalyzeKeywordJob {
  keywordId: string;
  organizationId: string;
}

@Processor(SERP_QUEUE)
export class SerpProcessor extends WorkerHost {
  private readonly logger = new Logger(SerpProcessor.name);

  constructor(
    private readonly serpService: SerpService,
    @InjectQueue(AI_GENERATION_QUEUE) private readonly aiQueue: Queue
  ) {
    super();
  }

  async process(job: Job<AnalyzeKeywordJob>) {
    if (job.name !== "analyze-keyword") {
      this.logger.warn(`Unknown job ${job.name}`);
      return;
    }

    await this.serpService.analyzeKeyword(job.data.keywordId, job.data.organizationId);

    await this.aiQueue.add(
      "generate-content",
      {
        keywordId: job.data.keywordId,
        organizationId: job.data.organizationId
      },
      {
        attempts: 3,
        backoff: { type: "exponential", delay: 2000 }
      }
    );
  }
}
