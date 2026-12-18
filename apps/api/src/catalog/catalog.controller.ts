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
      "Жанры, теги, годы, сезоны и форматы опубликованных тайтлов с количеством для фильтров каталога.",
  })
  @ApiOkResponse({ type: CatalogFacetsDto })
  facets(): Promise<CatalogFacetsDto> {
    return this.catalogService.listFacets();
  }
}
