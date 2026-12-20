import { ApiProperty } from "@nestjs/swagger";

import { AuthorRole, MediaKind } from "../../generated/prisma/client.js";

export class TitleAuthorDto {
  @ApiProperty({ example: "cmauthor000000000000000000" })
  id!: string;

  @ApiProperty({ example: "hideaki-anno" })
  slug!: string;

  @ApiProperty({ example: "Хидэаки Анно" })
  name!: string;

  @ApiProperty({ example: "Hideaki Anno" })
  originalName!: string;

  @ApiProperty({ enum: AuthorRole, example: AuthorRole.DIRECTOR })
  role!: AuthorRole;
}

export class TitleFranchisePartDto {
  @ApiProperty({ example: "cm0title000000000000000000" })
  id!: string;

  @ApiProperty({ example: "evangelion" })
  slug!: string;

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

export class TitleFranchiseDto {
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

  @ApiProperty({ type: String, nullable: true, example: "ТВ-сериал" })
  partLabel!: string | null;

  @ApiProperty({ example: 0 })
  position!: number;

  @ApiProperty({ type: [TitleFranchisePartDto] })
  parts!: TitleFranchisePartDto[];
}
