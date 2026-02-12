import { Injectable, NotFoundException } from "@nestjs/common";
import { OrganizationMemberStatus, Role } from "@prisma/client";

import { PrismaService } from "../../database/prisma.service";
import { UsersService } from "../users/users.service";
import { InviteMemberDto } from "./dto/invite-member.dto";

@Injectable()
export class OrganizationsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly usersService: UsersService
  ) {}

  async getOrganizationsForUser(userId: string) {
    return this.prisma.organizationMember.findMany({
      where: {
        userId,
        status: OrganizationMemberStatus.ACTIVE,
        deletedAt: null,
        organization: { deletedAt: null }
      },
      include: {
        organization: true
      }
    });
  }

  async inviteMember(organizationId: string, payload: InviteMemberDto, invitedById: string) {
    const invitee = await this.usersService.findByEmail(payload.email.toLowerCase());
    if (!invitee) {
      throw new NotFoundException("Invitee user not found");
    }

    return this.prisma.organizationMember.upsert({
      where: {
        organizationId_userId: {
          organizationId,
          userId: invitee.id
        }
      },
      update: {
        role: payload.role,
        status: OrganizationMemberStatus.ACTIVE,
        deletedAt: null
      },
      create: {
        organizationId,
        userId: invitee.id,
        role: payload.role === Role.ADMIN ? Role.ADMIN : payload.role,
        invitedById
      }
    });
  }
}
