import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Put,
  UseGuards,
} from "@nestjs/common";
import {
  ApiBadRequestResponse,
  ApiNoContentResponse,
  ApiNotFoundResponse,
  ApiOkResponse,
  ApiOperation,
  ApiParam,
  ApiTags,
  ApiUnauthorizedResponse,
} from "@nestjs/swagger";

import { AuthGuard } from "../auth/auth.guard.js";
import { CurrentUser } from "../auth/current-user.decorator.js";
import { AuthUserDto } from "../auth/dto/auth-user.dto.js";
import { RatingDto, RatingStateDto } from "./dto/rating.dto.js";
import { UpsertRatingDto } from "./dto/upsert-rating.dto.js";
import { RatingsService } from "./ratings.service.js";

@ApiTags("ratings")
@ApiUnauthorizedResponse({ description: "Требуется авторизация" })
@Controller({ path: "me/ratings", version: "1" })
@UseGuards(AuthGuard)
export class MeRatingsController {
  constructor(private readonly ratingsService: RatingsService) {}

  @Get(":titleId")
  @ApiOperation({
    summary: "Моя оценка тайтла",
    description:
      "Возвращает личную многокомпонентную оценку или rating: null, если оценки ещё нет.",
  })
  @ApiParam({ name: "titleId", description: "ID тайтла" })
  @ApiOkResponse({ type: RatingStateDto })
  async getRating(
    @CurrentUser() user: AuthUserDto,
    @Param("titleId") titleId: string,
  ): Promise<RatingStateDto> {
    const rating = await this.ratingsService.getUserRating(user.id, titleId);
    return { rating };
  }

  @Put(":titleId")
  @ApiOperation({
    summary: "Оценить тайтл",
    description:
      "Идемпотентно создаёт или заменяет оценку. Нужны все пять метрик: Атмосфера, Персонажи, Сюжет, Мир и Финал; каждая — целое число от 1 до 10. Общая оценка — среднее арифметическое.",
  })
  @ApiParam({ name: "titleId", description: "ID тайтла" })
  @ApiOkResponse({ type: RatingDto })
  @ApiBadRequestResponse({
    description: "Неполный набор метрик или неверное значение",
  })
  @ApiNotFoundResponse({ description: "Тайтл не найден" })
  upsertRating(
    @CurrentUser() user: AuthUserDto,
    @Param("titleId") titleId: string,
    @Body() dto: UpsertRatingDto,
  ): Promise<RatingDto> {
    return this.ratingsService.upsertUserRating(user.id, titleId, dto);
  }

  @Delete(":titleId")
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: "Удалить мою оценку тайтла" })
  @ApiParam({ name: "titleId", description: "ID тайтла" })
  @ApiNoContentResponse({ description: "Оценка удалена" })
  async deleteRating(
    @CurrentUser() user: AuthUserDto,
    @Param("titleId") titleId: string,
  ): Promise<void> {
    await this.ratingsService.deleteUserRating(user.id, titleId);
  }
}
