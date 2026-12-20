import { ApiProperty } from "@nestjs/swagger";

import { MediaKind } from "../../generated/prisma/client.js";

export class FranchiseSummaryDto {
  @ApiProperty({ example: "cmfranchise000000000000000" })
  id!: string;

  @ApiProperty({ example: "evangelion" })
  slug!: string;

  @ApiProperty({ example: "Евангелион" })
  title!: string;

  @ApiProperty({ example: "Neon Genesis Evangelion" })
  original!: string;

  @ApiProperty({ type: String, nullable: true })
  description!: string | null;

  @ApiProperty({ type: String, nullable: true })
  coverImageUrl!: string | null;

  @ApiProperty({ example: 2 })
  partsCount!: number;
}

export class FranchisePartDto {
  @ApiProperty({ example: "cm0title000000000000000000" })
  titleId!: string;

  @ApiProperty({ example: "evangelion" })
  titleSlug!: string;

  @ApiProperty({ example: "Евангелион" })
  title!: string;

  @ApiProperty({ example: "Neon Genesis Evangelion" })
  original!: string;

  @ApiProperty({ enum: MediaKind, example: MediaKind.ANIME })
  kind!: MediaKind;

  @ApiProperty({ example: 1995 })
  year!: number;

  @ApiProperty({ type: String, nullable: true, example: "ТВ-сериал" })
  partLabel!: string | null;

  @ApiProperty({ example: 0 })
  position!: number;

  @ApiProperty({ type: String, nullable: true })
  coverImageUrl!: string | null;
}

export class FranchiseDetailDto extends FranchiseSummaryDto {
  @ApiProperty({ type: [FranchisePartDto] })
  parts!: FranchisePartDto[];
}

export class FranchiseListDto {
  @ApiProperty({ type: [FranchiseSummaryDto] })
  items!: FranchiseSummaryDto[];
}
