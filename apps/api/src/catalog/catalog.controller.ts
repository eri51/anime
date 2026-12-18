import { Controller, Get, Query } from "@nestjs/common";
import {
  ApiBadRequestResponse,
  ApiOkResponse,
  ApiOperation,
  ApiTags,
} from "@nestjs/swagger";

import { CatalogService } from "./catalog.service.js";
import { CatalogFacetsQueryDto } from "./dto/catalog-facets-query.dto.js";
import { CatalogFacetsDto } from "./dto/catalog-facets.dto.js";

@ApiTags("catalog")
@Controller({ path: "catalog", version: "1" })
export class CatalogController {
  constructor(private readonly catalogService: CatalogService) {}

  @Get("facets")
  @ApiOperation({
    summary: "Фасеты каталога",
    description:
      "Жанры, теги, студии, годы, сезоны, форматы, статусы, возрастные рейтинги и первоисточники опубликованных тайтлов с количеством для фильтров каталога. Можно ограничить типом медиа через kind.",
  })
  @ApiOkResponse({ type: CatalogFacetsDto })
  @ApiBadRequestResponse({ description: "Некорректный тип медиа" })
  facets(@Query() query: CatalogFacetsQueryDto): Promise<CatalogFacetsDto> {
    return this.catalogService.listFacets(query.kind);
  }
}
