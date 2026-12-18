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
  Query,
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
import { AdminTitlesService } from "./admin-titles.service.js";
import { CreateAdminTitleDto } from "./dto/admin-title-input.dto.js";
import {
  AdminTitleDto,
  AdminTitleListResponseDto,
} from "./dto/admin-title.dto.js";
import { AdminTitlesQueryDto } from "./dto/admin-titles-query.dto.js";
import { UpdateAdminTitleDto } from "./dto/update-admin-title.dto.js";

@ApiTags("admin")
@ApiUnauthorizedResponse({ description: "Нет активной сессии" })
@ApiForbiddenResponse({ description: "Требуется роль ADMIN" })
@UseGuards(AuthGuard, RolesGuard)
@Roles(UserRole.ADMIN)
@Controller({ path: "admin/titles", version: "1" })
export class AdminTitlesController {
  constructor(private readonly adminTitlesService: AdminTitlesService) {}

  @Get()
  @ApiOperation({
    summary: "Список тайтлов для администратора",
    description:
      "Возвращает все тайтлы, включая черновики и архивные записи. Доступно только роли ADMIN. Поиск идёт по названию, оригиналу, романизации и slug; можно отфильтровать по статусу публикации и типу медиа.",
  })
  @ApiOkResponse({ type: AdminTitleListResponseDto })
  @ApiBadRequestResponse({ description: "Некорректные параметры запроса" })
  list(
    @Query() query: AdminTitlesQueryDto,
  ): Promise<AdminTitleListResponseDto> {
    return this.adminTitlesService.listTitles(query);
  }

  @Get(":id")
  @ApiOperation({ summary: "Тайтл для администратора" })
  @ApiParam({ name: "id", description: "Идентификатор тайтла" })
  @ApiOkResponse({ type: AdminTitleDto })
  @ApiNotFoundResponse({ description: "Тайтл не найден" })
  get(@Param("id") id: string): Promise<AdminTitleDto> {
    return this.adminTitlesService.getTitle(id);
  }

  @Post()
  @ApiOperation({
    summary: "Создать тайтл",
    description:
      "Создаёт запись каталога. По умолчанию новый тайтл получает статус черновика, экспонат «в работе», стандартный fallback-мотив обложки и placeholder редакционного вердикта, если вердикт не передан. Дата обновления карточки назначается сервером.",
  })
  @ApiCreatedResponse({ type: AdminTitleDto })
  @ApiBadRequestResponse({ description: "Некорректные данные тайтла" })
  @ApiConflictResponse({ description: "Slug уже занят" })
  create(@Body() dto: CreateAdminTitleDto): Promise<AdminTitleDto> {
    return this.adminTitlesService.createTitle(dto);
  }

  @Patch(":id")
  @ApiOperation({
    summary: "Обновить тайтл",
    description:
      "Частичное обновление карточки, публикации, статуса экспоната, связей, редакционного вердикта и персонажей. Переданные массивы жанров, тегов, студий и персонажей заменяют текущий набор; отсутствующие поля не меняются. Дата обновления карточки назначается сервером.",
  })
  @ApiParam({ name: "id", description: "Идентификатор тайтла" })
  @ApiOkResponse({ type: AdminTitleDto })
  @ApiBadRequestResponse({ description: "Некорректные данные тайтла" })
  @ApiNotFoundResponse({ description: "Тайтл не найден" })
  @ApiConflictResponse({ description: "Slug уже занят" })
  update(
    @Param("id") id: string,
    @Body() dto: UpdateAdminTitleDto,
  ): Promise<AdminTitleDto> {
    return this.adminTitlesService.updateTitle(id, dto);
  }

  @Delete(":id")
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({
    summary: "Удалить тайтл",
    description:
      "Удаляет запись, если она не используется в коллекциях и оценках пользователей. Связанные редакционный вердикт, персонажи и связи справочников удаляются каскадно.",
  })
  @ApiParam({ name: "id", description: "Идентификатор тайтла" })
  @ApiNoContentResponse({ description: "Тайтл удалён" })
  @ApiNotFoundResponse({ description: "Тайтл не найден" })
  @ApiConflictResponse({
    description: "Тайтл используется в коллекциях или оценках",
  })
  async remove(@Param("id") id: string): Promise<void> {
    await this.adminTitlesService.deleteTitle(id);
  }
}
