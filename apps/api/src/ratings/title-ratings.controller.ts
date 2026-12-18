import { Controller, Get, Param } from "@nestjs/common";
import {
  ApiNotFoundResponse,
  ApiOkResponse,
  ApiOperation,
  ApiParam,
  ApiTags,
} from "@nestjs/swagger";

import { TitleRatingsSummaryDto } from "./dto/title-ratings-summary.dto.js";
import { RatingsService } from "./ratings.service.js";

@ApiTags("ratings")
@Controller({ path: "titles", version: "1" })
export class TitleRatingsController {
  constructor(private readonly ratingsService: RatingsService) {}

  @Get(":slug/ratings")
  @ApiOperation({
    summary: "Агрегат пользовательских оценок тайтла",
    description:
      "Средняя пользовательская оценка, количество оценок и средние по пяти метрикам.",
  })
  @ApiParam({ name: "slug", example: "evangelion" })
  @ApiOkResponse({ type: TitleRatingsSummaryDto })
  @ApiNotFoundResponse({ description: "Тайтл не найден" })
  getTitleRatings(@Param("slug") slug: string): Promise<TitleRatingsSummaryDto> {
    return this.ratingsService.getTitleRatings(slug);
  }
}
