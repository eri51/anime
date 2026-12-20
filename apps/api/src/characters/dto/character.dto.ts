import { ApiProperty } from "@nestjs/swagger";

import { MediaKind } from "../../generated/prisma/client.js";

export class CharacterSummaryDto {
  @ApiProperty({ example: "cmcharacter00000000000000" })
  id!: string;

  @ApiProperty({ example: "shinji" })
  slug!: string;

  @ApiProperty({ example: "Синдзи Икари" })
  name!: string;

  @ApiProperty({ example: "Shinji Ikari" })
  originalName!: string;

  @ApiProperty({ type: String, nullable: true })
  imageUrl!: string | null;

  @ApiProperty({ example: 1 })
  appearancesCount!: number;
}

export class CharacterAppearanceDto {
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

  @ApiProperty({ example: "Пилот Евы-01" })
  role!: string;

  @ApiProperty({ type: String, nullable: true })
  coverImageUrl!: string | null;
}

export class CharacterDetailDto extends CharacterSummaryDto {
  @ApiProperty({ type: String, nullable: true })
  bio!: string | null;

  @ApiProperty({ type: [CharacterAppearanceDto] })
  appearances!: CharacterAppearanceDto[];
}

export class CharacterListDto {
  @ApiProperty({ type: [CharacterSummaryDto] })
  items!: CharacterSummaryDto[];
}
