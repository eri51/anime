import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Patch,
  Post,
  UseGuards,
} from "@nestjs/common";
import {
  ApiBadRequestResponse,
  ApiConflictResponse,
  ApiCreatedResponse,
  ApiForbiddenResponse,
  ApiNoContentResponse,
  ApiNotFoundResponse,
  ApiOkResponse,
  ApiOperation,
  ApiParam,
  ApiTags,
  ApiUnauthorizedResponse,
} from "@nestjs/swagger";

import { AuthGuard } from "../auth/auth.guard.js";
import { Roles } from "../auth/roles.decorator.js";
import { RolesGuard } from "../auth/roles.guard.js";
import { UserRole } from "../generated/prisma/client.js";
import { AdminFranchisesService } from "./admin-franchises.service.js";
import {
  AdminFranchiseDto,
  AdminFranchiseInputDto,
  AdminFranchiseListDto,
  UpdateAdminFranchiseDto,
} from "./dto/admin-entities.dto.js";

@ApiTags("admin")
@ApiUnauthorizedResponse({ description: "Нет активной сессии" })
@ApiForbiddenResponse({ description: "Требуется роль ADMIN" })
@UseGuards(AuthGuard, RolesGuard)
@Roles(UserRole.ADMIN)
@Controller({ path: "admin/franchises", version: "1" })
export class AdminFranchisesController {
  constructor(
    private readonly adminFranchisesService: AdminFranchisesService,
  ) {}

  @Get()
  @ApiOperation({ summary: "Список франшиз для администратора" })
  @ApiOkResponse({ type: AdminFranchiseListDto })
  list(): Promise<AdminFranchiseListDto> {
    return this.adminFranchisesService.listFranchises();
  }

  @Get(":id")
  @ApiOperation({ summary: "Франшиза для администратора" })
  @ApiParam({ name: "id" })
  @ApiOkResponse({ type: AdminFranchiseDto })
  @ApiNotFoundResponse({ description: "Франшиза не найдена" })
  get(@Param("id") id: string): Promise<AdminFranchiseDto> {
    return this.adminFranchisesService.getFranchise(id);
  }

  @Post()
  @ApiOperation({ summary: "Создать франшизу" })
  @ApiCreatedResponse({ type: AdminFranchiseDto })
  @ApiConflictResponse({ description: "Slug уже занят" })
  create(
    @Body() dto: AdminFranchiseInputDto,
  ): Promise<AdminFranchiseDto> {
    return this.adminFranchisesService.createFranchise(dto);
  }

  @Patch(":id")
  @ApiOperation({ summary: "Обновить франшизу" })
  @ApiParam({ name: "id" })
  @ApiOkResponse({ type: AdminFranchiseDto })
  @ApiBadRequestResponse({ description: "Некорректные данные франшизы" })
  @ApiConflictResponse({ description: "Slug уже занят" })
  @ApiNotFoundResponse({ description: "Франшиза не найдена" })
  update(
    @Param("id") id: string,
    @Body() dto: UpdateAdminFranchiseDto,
  ): Promise<AdminFranchiseDto> {
    return this.adminFranchisesService.updateFranchise(id, dto);
  }

  @Delete(":id")
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: "Удалить франшизу" })
  @ApiParam({ name: "id" })
  @ApiNoContentResponse({ description: "Франшиза удалена" })
  @ApiNotFoundResponse({ description: "Франшиза не найдена" })
  async remove(@Param("id") id: string): Promise<void> {
    await this.adminFranchisesService.deleteFranchise(id);
  }
}
