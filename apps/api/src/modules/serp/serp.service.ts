import { Inject, Injectable, NotFoundException } from "@nestjs/common";
import { KeywordStatus, SerpSource } from "@prisma/client";
import Redis from "ioredis";

import { REDIS_CLIENT } from "../../config/redis.module";
import { PrismaService } from "../../database/prisma.service";
import { GoogleCseClient } from "./clients/google-cse.client";
import { extractCompetitorSignals } from "./parsers/competitor-content.parser";

@Injectable()
export class SerpService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly googleCseClient: GoogleCseClient,
    @Inject(REDIS_CLIENT) private readonly redis: Redis
  ) {}

  async analyzeKeyword(keywordId: string, organizationId: string) {
    const keyword = await this.prisma.keyword.findFirst({
      where: {
        id: keywordId,
        organizationId,
        deletedAt: null
      }
    });

    if (!keyword) {
      throw new NotFoundException("Keyword not found");
    }

    await this.prisma.keyword.update({
      where: { id: keyword.id },
      data: { status: KeywordStatus.PROCESSING }
    });

    const cacheKey = `serp:${organizationId}:${keyword.locale}:${keyword.value.toLowerCase()}`;
    let results = await this.redis.get(cacheKey);
    let parsed:
      | Array<{
          rank: number;
          title: string;
          url: string;
          snippet: string;
        }>
      | null = null;

    if (results) {
      parsed = JSON.parse(results) as Array<{ rank: number; title: string; url: string; snippet: string }>;
    } else {
      parsed = await this.googleCseClient.fetchTopResults(keyword.value, keyword.locale);
      await this.redis.set(cacheKey, JSON.stringify(parsed), "EX", 60 * 60 * 6);
    }

    await this.prisma.$transaction([
      this.prisma.serpResult.deleteMany({
        where: {
          keywordId: keyword.id
        }
      }),
      this.prisma.serpResult.createMany({
        data: parsed.map((result) => {
          const signals = extractCompetitorSignals(result.title, result.snippet);
          return {
            organizationId,
            keywordId: keyword.id,
            source: SerpSource.GOOGLE_CSE,
            rank: result.rank,
            title: result.title,
            url: result.url,
            snippet: result.snippet,
            wordCount: signals.wordCount,
            headings: signals.headings
          };
        })
      })
    ]);

    return this.prisma.serpResult.findMany({
      where: { keywordId: keyword.id },
      orderBy: { rank: "asc" }
    });
  }

  listKeywordResults(keywordId: string, organizationId: string) {
    return this.prisma.serpResult.findMany({
      where: {
        keywordId,
        organizationId
      },
      orderBy: {
        rank: "asc"
      }
    });
  }
}
