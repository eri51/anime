import { Controller, Get } from "@nestjs/common";
import { ApiOkResponse, ApiOperation, ApiTags } from "@nestjs/swagger";

import { CatalogService } from "./catalog.service.js";
import { CatalogFacetsDto } from "./dto/catalog-facets.dto.js";

@ApiTags("catalog")
@Controller({ path: "catalog", version: "1" })
export class CatalogController {
  constructor(private readonly catalogService: CatalogService) {}

  @Get("facets")
  @ApiOperation({
    summary: "Фасеты каталога",
    description:
      "Жанры, теги, студии, годы, сезоны, форматы, статусы, возрастные рейтинги и первоисточники опубликованных тайтлов с количеством для фильтров каталога.",
  })
  @ApiOkResponse({ type: CatalogFacetsDto })
  facets(): Promise<CatalogFacetsDto> {
    return this.catalogService.listFacets();
  }
}
