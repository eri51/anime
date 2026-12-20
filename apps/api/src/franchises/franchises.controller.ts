import { Controller, Get, Param } from "@nestjs/common";
import {
  ApiNotFoundResponse,
  ApiOkResponse,
  ApiOperation,
  ApiParam,
  ApiTags,
} from "@nestjs/swagger";

import {
  FranchiseDetailDto,
  FranchiseListDto,
} from "./dto/franchise.dto.js";
import { FranchisesService } from "./franchises.service.js";

@ApiTags("franchises")
@Controller({ path: "franchises", version: "1" })
export class FranchisesController {
  constructor(private readonly franchisesService: FranchisesService) {}

  @Get()
  @ApiOperation({ summary: "Список франшиз" })
  @ApiOkResponse({ type: FranchiseListDto })
  list(): Promise<FranchiseListDto> {
    return this.franchisesService.listFranchises();
  }

  @Get(":slug")
  @ApiOperation({
    summary: "Франшиза и её части",
    description:
      "Возвращает франшизу и опубликованные тайтлы в правильном порядке.",
  })
  @ApiParam({ name: "slug", example: "evangelion" })
  @ApiOkResponse({ type: FranchiseDetailDto })
  @ApiNotFoundResponse({ description: "Франшиза не найдена" })
  getBySlug(@Param("slug") slug: string): Promise<FranchiseDetailDto> {
    return this.franchisesService.getFranchiseBySlug(slug);
  }
}
