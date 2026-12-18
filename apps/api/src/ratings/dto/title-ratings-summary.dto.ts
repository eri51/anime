import { ApiProperty } from "@nestjs/swagger";

import { RatingMetricKind } from "../../generated/prisma/client.js";

export class RatingMetricSummaryDto {
  @ApiProperty({
    enum: RatingMetricKind,
    example: RatingMetricKind.CHARACTERS,
  })
  metric!: RatingMetricKind;

  @ApiProperty({
    type: Number,
    nullable: true,
    example: 8.7,
    description: "Средняя оценка по метрике",
  })
  average!: number | null;

  @ApiProperty({ example: 3, description: "Сколько оценок содержит метрику" })
  count!: number;
}

export class TitleRatingsSummaryDto {
  @ApiProperty({ example: 3 })
  count!: number;

  @ApiProperty({
    type: Number,
    nullable: true,
    example: 8.4,
    description: "Средняя оценка по всем пользовательским оценкам",
  })
  average!: number | null;

  @ApiProperty({
    type: [RatingMetricSummaryDto],
    description: "Пять метрик в каноническом порядке",
  })
  metrics!: RatingMetricSummaryDto[];
}
