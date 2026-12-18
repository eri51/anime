import { Controller, Get } from "@nestjs/common";
import { ApiOkResponse, ApiOperation, ApiTags } from "@nestjs/swagger";

import { CatalogService } from "./catalog.service.js";
import { TagFacetDto } from "./dto/tag-facet.dto.js";

@ApiTags("tags")
@Controller({ path: "tags", version: "1" })
export class TagsController {
  constructor(private readonly catalogService: CatalogService) {}

  @Get()
  @ApiOperation({
    summary: "Теги опубликованных тайтлов",
    description: "Список тегов с количеством тайтлов для фильтра каталога.",
  })
  @ApiOkResponse({ type: [TagFacetDto] })
  list(): Promise<TagFacetDto[]> {
    return this.catalogService.listTags();
  }
}
