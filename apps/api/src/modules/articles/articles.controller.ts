import { Body, Controller, Get, Param, Patch, Query, UseGuards } from "@nestjs/common";

import { CurrentUser } from "../../common/decorators/current-user.decorator";
import { AuthenticatedUser } from "../../common/types/authenticated-user.type";
import { JwtAuthGuard } from "../auth/guards/jwt-auth.guard";
import { UpdateArticleDto } from "./dto/update-article.dto";
import { ArticlesService } from "./articles.service";

@Controller("articles")
@UseGuards(JwtAuthGuard)
export class ArticlesController {
  constructor(private readonly articlesService: ArticlesService) {}

  @Get()
  list(@CurrentUser() user: AuthenticatedUser, @Query("page") page?: string, @Query("pageSize") pageSize?: string) {
    return this.articlesService.list(user.organizationId, Number(page) || 1, Number(pageSize) || 20);
  }

  @Get(":articleId")
  getOne(@CurrentUser() user: AuthenticatedUser, @Param("articleId") articleId: string) {
    return this.articlesService.getById(user.organizationId, articleId);
  }

  @Patch(":articleId")
  update(
    @CurrentUser() user: AuthenticatedUser,
    @Param("articleId") articleId: string,
    @Body() payload: UpdateArticleDto
  ) {
    return this.articlesService.update(user.organizationId, articleId, payload);
  }
}
