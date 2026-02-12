import { Injectable } from "@nestjs/common";
import { Role, User } from "@prisma/client";
import * as bcrypt from "bcrypt";

import { PrismaService } from "../../database/prisma.service";
import { CreateUserDto } from "./dto/create-user.dto";

@Injectable()
export class UsersService {
  constructor(private readonly prisma: PrismaService) {}

  async findByEmail(email: string) {
    return this.prisma.user.findFirst({
      where: {
        email,
        deletedAt: null
      }
    });
  }

  async findById(userId: string) {
    return this.prisma.user.findFirst({
      where: {
        id: userId,
        deletedAt: null
      }
    });
  }

  async createWithOrganization(payload: CreateUserDto): Promise<{ user: User; organizationId: string }> {
    const passwordHash = await bcrypt.hash(payload.password, 12);
    const slug = payload.name
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)/g, "");

    const result = await this.prisma.$transaction(async (tx) => {
      const user = await tx.user.create({
        data: {
          email: payload.email.toLowerCase(),
          name: payload.name.trim(),
          passwordHash
        }
      });

      const organization = await tx.organization.create({
        data: {
          name: `${payload.name.trim()}'s Workspace`,
          slug: `${slug}-${Math.random().toString(36).slice(2, 8)}`,
          ownerId: user.id
        }
      });

      await tx.organizationMember.create({
        data: {
          organizationId: organization.id,
          userId: user.id,
          role: Role.OWNER
        }
      });

      return { user, organizationId: organization.id };
    });

    return result;
  }

  async listOrganizationUsers(organizationId: string) {
    return this.prisma.organizationMember.findMany({
      where: {
        organizationId,
        deletedAt: null
      },
      include: {
        user: {
          select: {
            id: true,
            email: true,
            name: true,
            createdAt: true
          }
        }
      },
      orderBy: {
        createdAt: "desc"
      }
    });
  }
}
