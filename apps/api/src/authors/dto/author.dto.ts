import { ApiProperty } from "@nestjs/swagger";

import { AuthorRole, MediaKind } from "../../generated/prisma/client.js";

export class AuthorSummaryDto {
  @ApiProperty({ example: "cmauthor000000000000000000" })
  id!: string;

  @ApiProperty({ example: "hideaki-anno" })
  slug!: string;

  @ApiProperty({ example: "Хидэаки Анно" })
  name!: string;

  @ApiProperty({ example: "Hideaki Anno" })
  originalName!: string;

  @ApiProperty({ type: String, nullable: true })
  imageUrl!: string | null;

  @ApiProperty({ example: 2 })
  worksCount!: number;
}

export class AuthorWorkDto {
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

  @ApiProperty({ enum: AuthorRole, example: AuthorRole.DIRECTOR })
  role!: AuthorRole;

  @ApiProperty({ type: String, nullable: true })
  coverImageUrl!: string | null;
}

export class AuthorDetailDto extends AuthorSummaryDto {
  @ApiProperty({ type: String, nullable: true })
  bio!: string | null;

  @ApiProperty({ type: String, nullable: true, example: "1960-05-22" })
  birthDate!: string | null;

  @ApiProperty({ type: String, nullable: true })
  deathDate!: string | null;

  @ApiProperty({ type: [AuthorWorkDto] })
  works!: AuthorWorkDto[];
}

export class AuthorListDto {
  @ApiProperty({ type: [AuthorSummaryDto] })
  items!: AuthorSummaryDto[];
}
