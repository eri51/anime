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
import { AdminAuthorsService } from "./admin-authors.service.js";
import {
  AdminAuthorDto,
  AdminAuthorInputDto,
  AdminAuthorListDto,
  UpdateAdminAuthorDto,
} from "./dto/admin-entities.dto.js";

@ApiTags("admin")
@ApiUnauthorizedResponse({ description: "Нет активной сессии" })
@ApiForbiddenResponse({ description: "Требуется роль ADMIN" })
@UseGuards(AuthGuard, RolesGuard)
@Roles(UserRole.ADMIN)
@Controller({ path: "admin/authors", version: "1" })
export class AdminAuthorsController {
  constructor(private readonly adminAuthorsService: AdminAuthorsService) {}

  @Get()
  @ApiOperation({ summary: "Список авторов для администратора" })
  @ApiOkResponse({ type: AdminAuthorListDto })
  list(): Promise<AdminAuthorListDto> {
    return this.adminAuthorsService.listAuthors();
  }

  @Get(":id")
  @ApiOperation({ summary: "Автор для администратора" })
  @ApiParam({ name: "id" })
  @ApiOkResponse({ type: AdminAuthorDto })
  @ApiNotFoundResponse({ description: "Автор не найден" })
  get(@Param("id") id: string): Promise<AdminAuthorDto> {
    return this.adminAuthorsService.getAuthor(id);
  }

  @Post()
  @ApiOperation({ summary: "Создать автора" })
  @ApiCreatedResponse({ type: AdminAuthorDto })
  @ApiConflictResponse({ description: "Slug уже занят" })
  create(@Body() dto: AdminAuthorInputDto): Promise<AdminAuthorDto> {
    return this.adminAuthorsService.createAuthor(dto);
  }

  @Patch(":id")
  @ApiOperation({ summary: "Обновить автора" })
  @ApiParam({ name: "id" })
  @ApiOkResponse({ type: AdminAuthorDto })
  @ApiBadRequestResponse({ description: "Некорректные данные автора" })
  @ApiConflictResponse({ description: "Slug уже занят" })
  @ApiNotFoundResponse({ description: "Автор не найден" })
  update(
    @Param("id") id: string,
    @Body() dto: UpdateAdminAuthorDto,
  ): Promise<AdminAuthorDto> {
    return this.adminAuthorsService.updateAuthor(id, dto);
  }

  @Delete(":id")
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: "Удалить автора" })
  @ApiParam({ name: "id" })
  @ApiNoContentResponse({ description: "Автор удалён" })
  @ApiNotFoundResponse({ description: "Автор не найден" })
  async remove(@Param("id") id: string): Promise<void> {
    await this.adminAuthorsService.deleteAuthor(id);
  }
}
