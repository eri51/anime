import { ApiProperty } from "@nestjs/swagger";

import {
  AgeRating,
  AiringStatus,
  Season,
  SourceType,
  TitleFormat,
} from "../../generated/prisma/client.js";

export class NamedFacetDto {
  @ApiProperty({ example: "приключения" })
  name!: string;

  @ApiProperty({
    description: "Количество опубликованных тайтлов с этим значением",
    example: 8,
  })
  count!: number;
}

export class YearFacetDto {
  @ApiProperty({ example: 2019 })
  year!: number;

  @ApiProperty({ example: 2 })
  count!: number;
}

export class SeasonFacetDto {
  @ApiProperty({ enum: Season, example: "SUMMER" })
  season!: Season;

  @ApiProperty({ example: 4 })
  count!: number;
}

export class FormatFacetDto {
  @ApiProperty({ enum: TitleFormat, example: "TV_SERIES" })
  format!: TitleFormat;

  @ApiProperty({ example: 24 })
  count!: number;
}

export class AiringStatusFacetDto {
  @ApiProperty({ enum: AiringStatus, example: "RELEASED" })
  airingStatus!: AiringStatus;

  @ApiProperty({ example: 22 })
  count!: number;
}

export class AgeRatingFacetDto {
  @ApiProperty({ enum: AgeRating, example: "R" })
  ageRating!: AgeRating;

  @ApiProperty({ example: 15 })
  count!: number;
}

export class SourceFacetDto {
  @ApiProperty({ enum: SourceType, example: "MANGA" })
  source!: SourceType;

  @ApiProperty({ example: 18 })
  count!: number;
}

export class CatalogFacetsDto {
  @ApiProperty({ type: [NamedFacetDto] })
  genres!: NamedFacetDto[];

  @ApiProperty({ type: [NamedFacetDto] })
  tags!: NamedFacetDto[];

  @ApiProperty({ type: [YearFacetDto] })
  years!: YearFacetDto[];

  @ApiProperty({ type: [SeasonFacetDto] })
  seasons!: SeasonFacetDto[];

  @ApiProperty({ type: [FormatFacetDto] })
  formats!: FormatFacetDto[];

  @ApiProperty({ type: [NamedFacetDto] })
  studios!: NamedFacetDto[];

  @ApiProperty({ type: [AiringStatusFacetDto] })
  airingStatuses!: AiringStatusFacetDto[];

  @ApiProperty({ type: [AgeRatingFacetDto] })
  ageRatings!: AgeRatingFacetDto[];

  @ApiProperty({ type: [SourceFacetDto] })
  sources!: SourceFacetDto[];
}
