import { ApiProperty } from "@nestjs/swagger";

import { Season, TitleFormat } from "../../generated/prisma/client.js";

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
}
