import { ApiProperty } from "@nestjs/swagger";
import { Type } from "class-transformer";
import {
  ArrayMaxSize,
  ArrayMinSize,
  IsArray,
  IsEnum,
  IsInt,
  Max,
  Min,
  ValidateNested,
} from "class-validator";

import { RatingMetricKind } from "../../generated/prisma/client.js";
import { RATING_METRICS } from "../ratings.constants.js";

export class RatingMetricValueDto {
  @ApiProperty({
    enum: RatingMetricKind,
    example: RatingMetricKind.ATMOSPHERE,
  })
  @IsEnum(RatingMetricKind, { message: "Неизвестная метрика" })
  metric!: RatingMetricKind;

  @ApiProperty({ minimum: 1, maximum: 10, example: 8 })
  @IsInt({ message: "Оценка должна быть целым числом" })
  @Min(1, { message: "Минимальная оценка — 1" })
  @Max(10, { message: "Максимальная оценка — 10" })
  value!: number;
}

export class UpsertRatingDto {
  @ApiProperty({
    type: [RatingMetricValueDto],
    description:
      "Ровно пять уникальных метрик: Атмосфера, Персонажи, Сюжет, Мир и Финал. Все значения — целые числа от 1 до 10.",
  })
  @IsArray({ message: "metrics должен быть массивом" })
  @ArrayMinSize(RATING_METRICS.length, {
    message: "Нужно оценить все пять метрик",
  })
  @ArrayMaxSize(RATING_METRICS.length, {
    message: "Нужно оценить все пять метрик",
  })
  @ValidateNested({ each: true })
  @Type(() => RatingMetricValueDto)
  metrics!: RatingMetricValueDto[];
}
