import { Controller, Get, Param } from "@nestjs/common";
import {
  ApiNotFoundResponse,
  ApiOkResponse,
  ApiOperation,
  ApiTags,
} from "@nestjs/swagger";

import {
  PublicProfileCollectionDto,
  PublicProfileDto,
} from "./dto/public-profile.dto.js";
import { ProfilesService } from "./profiles.service.js";

@ApiTags("profiles")
@Controller({ path: "profiles", version: "1" })
export class ProfilesController {
  constructor(private readonly profilesService: ProfilesService) {}

  @Get(":username")
  @ApiOperation({
    summary: "Публичный профиль",
    description:
      "Возвращает публичную часть профиля по логину. Скрытые и несуществующие профили отвечают 404.",
  })
  @ApiOkResponse({ type: PublicProfileDto })
  @ApiNotFoundResponse({ description: "Профиль не найден или скрыт" })
  getPublicProfile(
    @Param("username") username: string,
  ): Promise<PublicProfileDto> {
    return this.profilesService.getPublicProfile(username);
  }

  @Get(":username/collection")
  @ApiOperation({
    summary: "Публичная коллекция пользователя",
    description:
      "Возвращает опубликованные тайтлы из коллекции пользователя, если профиль публичный. Скрытые и несуществующие профили отвечают 404.",
  })
  @ApiOkResponse({ type: PublicProfileCollectionDto })
  @ApiNotFoundResponse({ description: "Профиль не найден или скрыт" })
  getPublicCollection(
    @Param("username") username: string,
  ): Promise<PublicProfileCollectionDto> {
    return this.profilesService.getPublicCollection(username);
  }
}
