import { Controller, Get, Param, Query } from "@nestjs/common";
import {
  ApiBadRequestResponse,
  ApiNotFoundResponse,
  ApiOkResponse,
  ApiOperation,
  ApiParam,
  ApiTags,
} from "@nestjs/swagger";

import { CatalogService } from "./catalog.service.js";
import { CatalogQueryDto } from "./dto/catalog-query.dto.js";
import { TitleListResponseDto } from "./dto/catalog-response.dto.js";
import { TitleDetailDto } from "./dto/title.dto.js";

@ApiTags("titles")
@Controller({ path: "titles", version: "1" })
export class TitlesController {
  constructor(private readonly catalogService: CatalogService) {}

  @Get()
  @ApiOperation({
    summary: "Список опубликованных тайтлов",
    description:
      "Поиск, фильтры по типу медиа, жанрам, тегам, студиям, сезону, году, формату, статусу, первоисточнику и возрастному рейтингу, сортировка и пагинация.",
  })
  @ApiOkResponse({ type: TitleListResponseDto })
  @ApiBadRequestResponse({ description: "Некорректные параметры запроса" })
  list(@Query() query: CatalogQueryDto): Promise<TitleListResponseDto> {
    return this.catalogService.listTitles(query);
  }

  @Get(":slug")
  @ApiOperation({ summary: "Тайтл с читательским рейтингом и персонажами" })
  @ApiParam({ name: "slug", example: "evangelion" })
  @ApiOkResponse({ type: TitleDetailDto })
  @ApiNotFoundResponse({ description: "Тайтл не найден" })
  getBySlug(@Param("slug") slug: string): Promise<TitleDetailDto> {
    return this.catalogService.getTitleBySlug(slug);
  }
}
