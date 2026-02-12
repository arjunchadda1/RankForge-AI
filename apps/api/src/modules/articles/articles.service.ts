import { Injectable, NotFoundException } from "@nestjs/common";
import { ArticleStatus } from "@prisma/client";

import { PrismaService } from "../../database/prisma.service";
import { UpdateArticleDto } from "./dto/update-article.dto";

@Injectable()
export class ArticlesService {
  constructor(private readonly prisma: PrismaService) {}

  list(organizationId: string, page = 1, pageSize = 20) {
    return this.prisma.article.findMany({
      where: {
        organizationId,
        deletedAt: null
      },
      orderBy: {
        createdAt: "desc"
      },
      skip: (page - 1) * pageSize,
      take: pageSize
    });
  }

  async getById(organizationId: string, articleId: string) {
    const article = await this.prisma.article.findFirst({
      where: {
        id: articleId,
        organizationId,
        deletedAt: null
      }
    });
    if (!article) {
      throw new NotFoundException("Article not found");
    }
    return article;
  }

  async update(organizationId: string, articleId: string, payload: UpdateArticleDto) {
    await this.getById(organizationId, articleId);
    return this.prisma.article.update({
      where: { id: articleId },
      data: {
        title: payload.title,
        content: payload.content,
        status: payload.status,
        publishedAt: payload.status === ArticleStatus.PUBLISHED ? new Date() : undefined
      }
    });
  }
}
