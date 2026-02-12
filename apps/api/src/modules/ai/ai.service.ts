import { Injectable, NotFoundException } from "@nestjs/common";
import { ArticleStatus } from "@prisma/client";

import { PrismaService } from "../../database/prisma.service";
import { OpenAiProvider } from "./providers/openai.provider";
import { AiUsageTrackerService } from "./trackers/ai-usage-tracker.service";

@Injectable()
export class AiService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly openAiProvider: OpenAiProvider,
    private readonly usageTracker: AiUsageTrackerService
  ) {}

  async generateForKeyword(keywordId: string, organizationId: string, userId?: string) {
    const keyword = await this.prisma.keyword.findFirst({
      where: {
        id: keywordId,
        organizationId,
        deletedAt: null
      },
      include: {
        serpResults: {
          orderBy: {
            rank: "asc"
          }
        }
      }
    });

    if (!keyword) {
      throw new NotFoundException("Keyword not found");
    }

    if (keyword.serpResults.length === 0) {
      throw new NotFoundException("No SERP results available for this keyword");
    }

    await this.usageTracker.enforceTokenQuota(organizationId, 3500);

    const competitorOutline = keyword.serpResults
      .slice(0, 10)
      .map((row) => `- Rank ${row.rank}: ${row.title}`)
      .join("\n");

    const briefPrompt = `Create a concise SEO content brief for keyword "${keyword.value}".\nLocale: ${
      keyword.locale
    }\nCompetitors:\n${competitorOutline}\n\nReturn headings, user intent, and FAQ bullets.`;

    const briefResult = await this.openAiProvider.generateCompletion(
      "You are a senior SEO strategist generating content briefs for production SEO workflows.",
      briefPrompt
    );

    await this.usageTracker.logUsage({
      organizationId,
      userId,
      module: "brief-generation",
      model: briefResult.model,
      promptTokens: briefResult.promptTokens,
      completionTokens: briefResult.completionTokens,
      metadata: { keywordId }
    });

    const brief = await this.prisma.contentBrief.create({
      data: {
        organizationId,
        keywordId,
        generatedById: userId,
        model: briefResult.model,
        promptTokens: briefResult.promptTokens,
        completionTokens: briefResult.completionTokens,
        outline: {
          raw: briefResult.content
        }
      }
    });

    await this.usageTracker.enforceTokenQuota(organizationId, 10_000);

    const articleResult = await this.openAiProvider.generateCompletion(
      "You are an expert SEO writer. Produce factual, clear, and actionable markdown articles.",
      `Write a full SEO article in markdown for keyword "${keyword.value}". Use this brief:\n${briefResult.content}`
    );

    await this.usageTracker.logUsage({
      organizationId,
      userId,
      module: "article-generation",
      model: articleResult.model,
      promptTokens: articleResult.promptTokens,
      completionTokens: articleResult.completionTokens,
      metadata: { keywordId, briefId: brief.id }
    });

    const article = await this.prisma.article.create({
      data: {
        organizationId,
        keywordId,
        briefId: brief.id,
        authorId: userId,
        title: `${keyword.value} - SEO article draft`,
        content: articleResult.content,
        status: ArticleStatus.DRAFT,
        model: articleResult.model,
        promptTokens: articleResult.promptTokens,
        completionTokens: articleResult.completionTokens
      }
    });

    return {
      keywordId,
      briefId: brief.id,
      articleId: article.id
    };
  }

  streamPreview(prompt: string, context?: string) {
    const fullPrompt = context ? `${context}\n\n${prompt}` : prompt;
    return this.openAiProvider.streamCompletion(
      "You stream short SEO writing suggestions in markdown.",
      fullPrompt
    );
  }
}
