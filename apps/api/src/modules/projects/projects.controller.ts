import { Body, Controller, Get, Post, Query, UseGuards } from "@nestjs/common";

import { CurrentUser } from "../../common/decorators/current-user.decorator";
import { AuthenticatedUser } from "../../common/types/authenticated-user.type";
import { JwtAuthGuard } from "../auth/guards/jwt-auth.guard";
import { CreateProjectDto } from "./dto/create-project.dto";
import { ProjectsService } from "./projects.service";

@Controller("projects")
@UseGuards(JwtAuthGuard)
export class ProjectsController {
  constructor(private readonly projectsService: ProjectsService) {}

  @Post()
  createProject(@CurrentUser() user: AuthenticatedUser, @Body() payload: CreateProjectDto) {
    return this.projectsService.create(user.organizationId, user.userId, payload);
  }

  @Get()
  listProjects(
    @CurrentUser() user: AuthenticatedUser,
    @Query("page") page?: string,
    @Query("pageSize") pageSize?: string
  ) {
    return this.projectsService.list(user.organizationId, Number(page) || 1, Number(pageSize) || 20);
  }
}
