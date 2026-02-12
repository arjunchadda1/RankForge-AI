import { Injectable, NotFoundException } from "@nestjs/common";
import { KeywordStatus } from "@prisma/client";

import { PrismaService } from "../../database/prisma.service";
import { scoreContent } from "./engines/content-scoring.engine";

@Injectable()
export class ScoringService {
  constructor(private readonly prisma: PrismaService) {}

  async scoreArticle(organizationId: string, articleId: string) {
    const article = await this.prisma.article.findFirst({
      where: {
        id: articleId,
        organizationId,
        deletedAt: null
      },
      include: {
        keyword: true
      }
    });

    if (!article) {
      throw new NotFoundException("Article not found");
    }

    const result = scoreContent({
      content: article.content,
      keyword: article.keyword.value
    });

    return this.prisma.contentScore.upsert({
      where: {
        articleId: article.id
      },
      update: {
        readability: result.readability,
        seo: result.seo,
        structure: result.structure,
        overall: result.overall,
        suggestions: result.suggestions
      },
      create: {
        organizationId,
        keywordId: article.keywordId,
        articleId: article.id,
        readability: result.readability,
        seo: result.seo,
        structure: result.structure,
        overall: result.overall,
        suggestions: result.suggestions
      }
    });
  }

  async scoreLatestArticle(keywordId: string, organizationId: string) {
    const article = await this.prisma.article.findFirst({
      where: {
        keywordId,
        organizationId,
        deletedAt: null
      },
      orderBy: {
        createdAt: "desc"
      }
    });

    if (!article) {
      throw new NotFoundException("No article found for keyword");
    }

    const score = await this.scoreArticle(organizationId, article.id);

    await this.prisma.keyword.update({
      where: { id: keywordId },
      data: { status: KeywordStatus.COMPLETED }
    });

    return score;
  }
}
