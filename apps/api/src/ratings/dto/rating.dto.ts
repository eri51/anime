import { ApiProperty } from "@nestjs/swagger";

import { RatingMetricKind } from "../../generated/prisma/client.js";

export class RatingMetricDto {
  @ApiProperty({
    enum: RatingMetricKind,
    example: RatingMetricKind.ATMOSPHERE,
    description: "Метрика оценки",
  })
  metric!: RatingMetricKind;

  @ApiProperty({ minimum: 1, maximum: 10, example: 9 })
  value!: number;
}

export class RatingDto {
  @ApiProperty({ example: "cm0title000000000000000000" })
  titleId!: string;

  @ApiProperty({
    description: "Средняя оценка по пяти метрикам",
    example: 8.2,
  })
  overall!: number;

  @ApiProperty({
    type: [RatingMetricDto],
    description: "Пять метрик в каноническом порядке",
  })
  metrics!: RatingMetricDto[];

  @ApiProperty({ format: "date-time" })
  createdAt!: string;

  @ApiProperty({ format: "date-time" })
  updatedAt!: string;
}

export class RatingStateDto {
  @ApiProperty({
    type: RatingDto,
    nullable: true,
    description: "Личная оценка тайтла или null, если оценки ещё нет",
  })
  rating!: RatingDto | null;
}
