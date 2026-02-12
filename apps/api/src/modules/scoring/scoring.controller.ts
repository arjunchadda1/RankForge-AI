import { Body, Controller, Post, UseGuards } from "@nestjs/common";

import { CurrentUser } from "../../common/decorators/current-user.decorator";
import { AuthenticatedUser } from "../../common/types/authenticated-user.type";
import { JwtAuthGuard } from "../auth/guards/jwt-auth.guard";
import { RunScoringDto } from "./dto/run-scoring.dto";
import { ScoringService } from "./scoring.service";

@Controller("scoring")
@UseGuards(JwtAuthGuard)
export class ScoringController {
  constructor(private readonly scoringService: ScoringService) {}

  @Post("run")
  run(@CurrentUser() user: AuthenticatedUser, @Body() payload: RunScoringDto) {
    if (payload.articleId) {
      return this.scoringService.scoreArticle(user.organizationId, payload.articleId);
    }
    if (payload.keywordId) {
      return this.scoringService.scoreLatestArticle(payload.keywordId, user.organizationId);
    }
    return { message: "Provide articleId or keywordId" };
  }
}
