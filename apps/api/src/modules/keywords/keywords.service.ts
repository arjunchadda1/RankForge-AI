import { InjectQueue } from "@nestjs/bullmq";
import { BadRequestException, Injectable } from "@nestjs/common";
import { KeywordStatus } from "@prisma/client";
import { Queue } from "bullmq";

import { SERP_QUEUE } from "../../common/constants/queues";
import { PrismaService } from "../../database/prisma.service";
import { BillingService } from "../billing/billing.service";
import { CreateKeywordDto } from "./dto/create-keyword.dto";

@Injectable()
export class KeywordsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly billingService: BillingService,
    @InjectQueue(SERP_QUEUE) private readonly serpQueue: Queue
  ) {}

  async create(organizationId: string, createdById: string, payload: CreateKeywordDto) {
    await this.billingService.enforceKeywordLimit(organizationId);

    const project = await this.prisma.project.findFirst({
      where: {
        id: payload.projectId,
        organizationId,
        deletedAt: null
      },
      select: {
        id: true
      }
    });

    if (!project) {
      throw new BadRequestException("Invalid project for organization");
    }

    const keyword = await this.prisma.keyword.create({
      data: {
        organizationId,
        projectId: payload.projectId,
        createdById,
        value: payload.value.trim(),
        locale: payload.locale ?? "en-US",
        status: KeywordStatus.PENDING
      }
    });

    await this.serpQueue.add(
      "analyze-keyword",
      {
        keywordId: keyword.id,
        organizationId
      },
      {
        attempts: 3,
        backoff: {
          type: "exponential",
          delay: 2000
        },
        removeOnComplete: 1000,
        removeOnFail: 1000
      }
    );

    return keyword;
  }

  list(organizationId: string, projectId?: string, page = 1, pageSize = 20) {
    return this.prisma.keyword.findMany({
      where: {
        organizationId,
        projectId,
        deletedAt: null
      },
      orderBy: {
        createdAt: "desc"
      },
      skip: (page - 1) * pageSize,
      take: pageSize
    });
  }
}
