import { Controller, Get, Param } from "@nestjs/common";
import {
  ApiNotFoundResponse,
  ApiOkResponse,
  ApiOperation,
  ApiParam,
  ApiTags,
} from "@nestjs/swagger";

import { CharactersService } from "./characters.service.js";
import {
  CharacterDetailDto,
  CharacterListDto,
} from "./dto/character.dto.js";

@ApiTags("characters")
@Controller({ path: "characters", version: "1" })
export class CharactersController {
  constructor(private readonly charactersService: CharactersService) {}

  @Get()
  @ApiOperation({ summary: "Список персонажей" })
  @ApiOkResponse({ type: CharacterListDto })
  list(): Promise<CharacterListDto> {
    return this.charactersService.listCharacters();
  }

  @Get(":slug")
  @ApiOperation({
    summary: "Персонаж и его появления",
    description:
      "Возвращает персонажа, описание и опубликованные аниме и мангу с его участием.",
  })
  @ApiParam({ name: "slug", example: "shinji" })
  @ApiOkResponse({ type: CharacterDetailDto })
  @ApiNotFoundResponse({ description: "Персонаж не найден" })
  getBySlug(@Param("slug") slug: string): Promise<CharacterDetailDto> {
    return this.charactersService.getCharacterBySlug(slug);
  }
}
