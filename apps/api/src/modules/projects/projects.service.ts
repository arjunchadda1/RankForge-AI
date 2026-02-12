import { Injectable } from "@nestjs/common";

import { BillingService } from "../billing/billing.service";
import { PrismaService } from "../../database/prisma.service";
import { CreateProjectDto } from "./dto/create-project.dto";

@Injectable()
export class ProjectsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly billingService: BillingService
  ) {}

  async create(organizationId: string, createdById: string, payload: CreateProjectDto) {
    await this.billingService.enforceProjectLimit(organizationId);

    return this.prisma.project.create({
      data: {
        organizationId,
        createdById,
        name: payload.name.trim(),
        description: payload.description?.trim()
      }
    });
  }

  list(organizationId: string, page = 1, pageSize = 20) {
    return this.prisma.project.findMany({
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
}
