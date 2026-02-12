import { Body, Controller, Get, Post, Query, UseGuards } from "@nestjs/common";

import { CurrentUser } from "../../common/decorators/current-user.decorator";
import { AuthenticatedUser } from "../../common/types/authenticated-user.type";
import { JwtAuthGuard } from "../auth/guards/jwt-auth.guard";
import { CreateKeywordDto } from "./dto/create-keyword.dto";
import { KeywordsService } from "./keywords.service";

@Controller("keywords")
@UseGuards(JwtAuthGuard)
export class KeywordsController {
  constructor(private readonly keywordsService: KeywordsService) {}

  @Post()
  createKeyword(@CurrentUser() user: AuthenticatedUser, @Body() payload: CreateKeywordDto) {
    return this.keywordsService.create(user.organizationId, user.userId, payload);
  }

  @Get()
  listKeywords(
    @CurrentUser() user: AuthenticatedUser,
    @Query("projectId") projectId?: string,
    @Query("page") page?: string,
    @Query("pageSize") pageSize?: string
  ) {
    return this.keywordsService.list(user.organizationId, projectId, Number(page) || 1, Number(pageSize) || 20);
  }
}
