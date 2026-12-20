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
import { AdminCharactersService } from "./admin-characters.service.js";
import {
  AdminCharacterDto,
  AdminCharacterInputDto,
  AdminCharacterListDto,
  UpdateAdminCharacterDto,
} from "./dto/admin-entities.dto.js";

@ApiTags("admin")
@ApiUnauthorizedResponse({ description: "Нет активной сессии" })
@ApiForbiddenResponse({ description: "Требуется роль ADMIN" })
@UseGuards(AuthGuard, RolesGuard)
@Roles(UserRole.ADMIN)
@Controller({ path: "admin/characters", version: "1" })
export class AdminCharactersController {
  constructor(
    private readonly adminCharactersService: AdminCharactersService,
  ) {}

  @Get()
  @ApiOperation({ summary: "Список персонажей для администратора" })
  @ApiOkResponse({ type: AdminCharacterListDto })
  list(): Promise<AdminCharacterListDto> {
    return this.adminCharactersService.listCharacters();
  }

  @Get(":id")
  @ApiOperation({ summary: "Персонаж для администратора" })
  @ApiParam({ name: "id" })
  @ApiOkResponse({ type: AdminCharacterDto })
  @ApiNotFoundResponse({ description: "Персонаж не найден" })
  get(@Param("id") id: string): Promise<AdminCharacterDto> {
    return this.adminCharactersService.getCharacter(id);
  }

  @Post()
  @ApiOperation({ summary: "Создать персонажа" })
  @ApiCreatedResponse({ type: AdminCharacterDto })
  @ApiConflictResponse({ description: "Slug уже занят" })
  create(
    @Body() dto: AdminCharacterInputDto,
  ): Promise<AdminCharacterDto> {
    return this.adminCharactersService.createCharacter(dto);
  }

  @Patch(":id")
  @ApiOperation({ summary: "Обновить персонажа" })
  @ApiParam({ name: "id" })
  @ApiOkResponse({ type: AdminCharacterDto })
  @ApiBadRequestResponse({ description: "Некорректные данные персонажа" })
  @ApiConflictResponse({ description: "Slug уже занят" })
  @ApiNotFoundResponse({ description: "Персонаж не найден" })
  update(
    @Param("id") id: string,
    @Body() dto: UpdateAdminCharacterDto,
  ): Promise<AdminCharacterDto> {
    return this.adminCharactersService.updateCharacter(id, dto);
  }

  @Delete(":id")
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: "Удалить персонажа" })
  @ApiParam({ name: "id" })
  @ApiNoContentResponse({ description: "Персонаж удалён" })
  @ApiNotFoundResponse({ description: "Персонаж не найден" })
  async remove(@Param("id") id: string): Promise<void> {
    await this.adminCharactersService.deleteCharacter(id);
  }
}
