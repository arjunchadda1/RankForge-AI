import { Processor, WorkerHost } from "@nestjs/bullmq";
import { Logger } from "@nestjs/common";
import { Job } from "bullmq";

import { SCORING_QUEUE } from "../../common/constants/queues";
import { ScoringService } from "../../modules/scoring/scoring.service";

interface ScoreContentJob {
  keywordId: string;
  organizationId: string;
}

@Processor(SCORING_QUEUE)
export class ScoringProcessor extends WorkerHost {
  private readonly logger = new Logger(ScoringProcessor.name);

  constructor(private readonly scoringService: ScoringService) {
    super();
  }

  async process(job: Job<ScoreContentJob>) {
    if (job.name !== "score-content") {
      this.logger.warn(`Unknown job ${job.name}`);
      return;
    }

    await this.scoringService.scoreLatestArticle(job.data.keywordId, job.data.organizationId);
  }
}
