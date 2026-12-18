import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Put,
  Query,
  UseGuards,
} from "@nestjs/common";
import {
  ApiBadRequestResponse,
  ApiNoContentResponse,
  ApiNotFoundResponse,
  ApiOkResponse,
  ApiOperation,
  ApiParam,
  ApiTags,
  ApiUnauthorizedResponse,
} from "@nestjs/swagger";

import { AuthGuard } from "../auth/auth.guard.js";
import { CurrentUser } from "../auth/current-user.decorator.js";
import { AuthUserDto } from "../auth/dto/auth-user.dto.js";
import {
  LibraryEntryDto,
  LibraryEntryStateDto,
  LibraryListResponseDto,
} from "./dto/library-entry.dto.js";
import { LibraryQueryDto } from "./dto/library-query.dto.js";
import { UpsertLibraryDto } from "./dto/upsert-library.dto.js";
import { LibraryService } from "./library.service.js";

@ApiTags("library")
@ApiUnauthorizedResponse({ description: "Требуется авторизация" })
@Controller({ path: "me/library", version: "1" })
@UseGuards(AuthGuard)
export class MeLibraryController {
  constructor(private readonly libraryService: LibraryService) {}

  @Get()
  @ApiOperation({
    summary: "Моя коллекция",
    description:
      "Записи коллекции с данными тайтла и личной оценкой. Можно отфильтровать по статусу.",
  })
  @ApiOkResponse({ type: LibraryListResponseDto })
  @ApiBadRequestResponse({ description: "Недопустимый статус" })
  list(
    @CurrentUser() user: AuthUserDto,
    @Query() query: LibraryQueryDto,
  ): Promise<LibraryListResponseDto> {
    return this.libraryService.listEntries(user.id, query);
  }

  @Get(":titleId")
  @ApiOperation({
    summary: "Моя запись коллекции по тайтлу",
    description:
      "Возвращает запись коллекции или entry: null, если тайтла в коллекции нет.",
  })
  @ApiParam({ name: "titleId", description: "ID тайтла" })
  @ApiOkResponse({ type: LibraryEntryStateDto })
  getEntry(
    @CurrentUser() user: AuthUserDto,
    @Param("titleId") titleId: string,
  ): Promise<LibraryEntryStateDto> {
    return this.libraryService.getEntry(user.id, titleId);
  }

  @Put(":titleId")
  @ApiOperation({
    summary: "Добавить или обновить тайтл в коллекции",
    description:
      "Идемпотентно создаёт или заменяет запись. Обязателен статус; progress, startedAt и finishedAt необязательны и заменяют прежние значения (null или отсутствие поля очищает их). Прогресс автоматически переводит PLANNED в IN_PROGRESS, а достижение episodesCount — в COMPLETED; статус COMPLETED фиксирует прогресс на полном числе эпизодов или глав.",
  })
  @ApiParam({ name: "titleId", description: "ID тайтла" })
  @ApiOkResponse({ type: LibraryEntryDto })
  @ApiBadRequestResponse({ description: "Некорректные данные записи" })
  @ApiNotFoundResponse({ description: "Тайтл не найден" })
  upsertEntry(
    @CurrentUser() user: AuthUserDto,
    @Param("titleId") titleId: string,
    @Body() dto: UpsertLibraryDto,
  ): Promise<LibraryEntryDto> {
    return this.libraryService.upsertEntry(user.id, titleId, dto);
  }

  @Delete(":titleId")
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({
    summary: "Убрать тайтл из коллекции",
    description: "Удаляет запись коллекции; личная оценка тайтла сохраняется.",
  })
  @ApiParam({ name: "titleId", description: "ID тайтла" })
  @ApiNoContentResponse({ description: "Запись удалена" })
  async deleteEntry(
    @CurrentUser() user: AuthUserDto,
    @Param("titleId") titleId: string,
  ): Promise<void> {
    await this.libraryService.deleteEntry(user.id, titleId);
  }
}
