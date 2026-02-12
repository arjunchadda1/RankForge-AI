import { Body, Controller, Get, Param, Post, UseGuards } from "@nestjs/common";

import { CurrentUser } from "../../common/decorators/current-user.decorator";
import { AuthenticatedUser } from "../../common/types/authenticated-user.type";
import { JwtAuthGuard } from "../auth/guards/jwt-auth.guard";
import { AnalyzeKeywordDto } from "./dto/analyze-keyword.dto";
import { SerpService } from "./serp.service";

@Controller("serp")
@UseGuards(JwtAuthGuard)
export class SerpController {
  constructor(private readonly serpService: SerpService) {}

  @Post("analyze")
  analyze(@CurrentUser() user: AuthenticatedUser, @Body() payload: AnalyzeKeywordDto) {
    return this.serpService.analyzeKeyword(payload.keywordId, user.organizationId);
  }

  @Get(":keywordId")
  list(@CurrentUser() user: AuthenticatedUser, @Param("keywordId") keywordId: string) {
    return this.serpService.listKeywordResults(keywordId, user.organizationId);
  }
}
