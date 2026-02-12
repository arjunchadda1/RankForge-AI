import { Body, Controller, Post, Res, UseGuards } from "@nestjs/common";
import type { Response } from "express";

import { CurrentUser } from "../../common/decorators/current-user.decorator";
import { AuthenticatedUser } from "../../common/types/authenticated-user.type";
import { JwtAuthGuard } from "../auth/guards/jwt-auth.guard";
import { GenerateContentDto } from "./dto/generate-content.dto";
import { StreamPreviewDto } from "./dto/stream-preview.dto";
import { AiService } from "./ai.service";

@Controller("ai")
@UseGuards(JwtAuthGuard)
export class AiController {
  constructor(private readonly aiService: AiService) {}

  @Post("generate")
  generate(@CurrentUser() user: AuthenticatedUser, @Body() payload: GenerateContentDto) {
    return this.aiService.generateForKeyword(payload.keywordId, user.organizationId, user.userId);
  }

  @Post("stream")
  async stream(
    @Body() payload: StreamPreviewDto,
    @Res() response: Response
  ) {
    response.setHeader("Content-Type", "text/event-stream");
    response.setHeader("Cache-Control", "no-cache");
    response.setHeader("Connection", "keep-alive");
    response.flushHeaders();

    for await (const chunk of this.aiService.streamPreview(payload.prompt, payload.context)) {
      response.write(`data: ${JSON.stringify({ chunk })}\n\n`);
    }

    response.write("event: done\ndata: {}\n\n");
    response.end();
  }
}
