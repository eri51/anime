import { Controller, Get, Query, UseGuards } from "@nestjs/common";
import {
  ApiBadRequestResponse,
  ApiForbiddenResponse,
  ApiOkResponse,
  ApiOperation,
  ApiTags,
  ApiUnauthorizedResponse,
} from "@nestjs/swagger";

import { AuthGuard } from "../auth/auth.guard.js";
import { Roles } from "../auth/roles.decorator.js";
import { RolesGuard } from "../auth/roles.guard.js";
import { UserRole } from "../generated/prisma/client.js";
import { AdminRelationsService } from "./admin-relations.service.js";
import {
  AdminRelationListDto,
  AdminRelationsQueryDto,
} from "./dto/admin-relations.dto.js";

@ApiTags("admin")
@ApiUnauthorizedResponse({ description: "Нет активной сессии" })
@ApiForbiddenResponse({ description: "Требуется роль ADMIN" })
@UseGuards(AuthGuard, RolesGuard)
@Roles(UserRole.ADMIN)
@Controller({ path: "admin/relations", version: "1" })
export class AdminRelationsController {
  constructor(
    private readonly adminRelationsService: AdminRelationsService,
  ) {}

  @Get()
  @ApiOperation({
    summary: "Подсказки для связей тайтла",
    description:
      "Возвращает существующие жанры, теги или студии из справочника с поиском по части названия. Доступно только роли ADMIN.",
  })
  @ApiOkResponse({ type: AdminRelationListDto })
  @ApiBadRequestResponse({ description: "Некорректные параметры запроса" })
  search(@Query() query: AdminRelationsQueryDto): Promise<AdminRelationListDto> {
    return this.adminRelationsService.search(query);
  }
}
