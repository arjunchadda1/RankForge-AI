import { InjectQueue, Processor, WorkerHost } from "@nestjs/bullmq";
import { Logger } from "@nestjs/common";
import { Job, Queue } from "bullmq";

import { AI_GENERATION_QUEUE, SCORING_QUEUE } from "../../common/constants/queues";
import { AiService } from "../../modules/ai/ai.service";

interface GenerateContentJob {
  keywordId: string;
  organizationId: string;
}

@Processor(AI_GENERATION_QUEUE)
export class AiProcessor extends WorkerHost {
  private readonly logger = new Logger(AiProcessor.name);

  constructor(
    private readonly aiService: AiService,
    @InjectQueue(SCORING_QUEUE) private readonly scoringQueue: Queue
  ) {
    super();
  }

  async process(job: Job<GenerateContentJob>) {
    if (job.name !== "generate-content") {
      this.logger.warn(`Unknown job ${job.name}`);
      return;
    }

    await this.aiService.generateForKeyword(job.data.keywordId, job.data.organizationId);

    await this.scoringQueue.add(
      "score-content",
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
