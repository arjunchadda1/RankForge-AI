import { Body, Controller, Get, Post, UseGuards } from "@nestjs/common";
import { Role } from "@prisma/client";

import { CurrentUser } from "../../common/decorators/current-user.decorator";
import { Roles } from "../../common/decorators/roles.decorator";
import { RolesGuard } from "../../common/guards/roles.guard";
import { AuthenticatedUser } from "../../common/types/authenticated-user.type";
import { JwtAuthGuard } from "../auth/guards/jwt-auth.guard";
import { InviteMemberDto } from "./dto/invite-member.dto";
import { OrganizationsService } from "./organizations.service";

@Controller("organizations")
@UseGuards(JwtAuthGuard)
export class OrganizationsController {
  constructor(private readonly organizationsService: OrganizationsService) {}

  @Get("my")
  getMyOrganizations(@CurrentUser() user: AuthenticatedUser) {
    return this.organizationsService.getOrganizationsForUser(user.userId);
  }

  @Post("members/invite")
  @UseGuards(RolesGuard)
  @Roles(Role.OWNER, Role.ADMIN)
  inviteMember(@CurrentUser() user: AuthenticatedUser, @Body() payload: InviteMemberDto) {
    return this.organizationsService.inviteMember(user.organizationId, payload, user.userId);
  }
}
