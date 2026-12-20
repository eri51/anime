import { ApiProperty } from "@nestjs/swagger";

import {
  AgeRating,
  AiringStatus,
  ExhibitStatus,
  MediaKind,
  Season,
  SourceType,
  TitleFormat,
} from "../../generated/prisma/client.js";
import { ReaderRatingDto } from "./reader-rating.dto.js";
import { TitleCharacterDto } from "./title-character.dto.js";
import { TitleAuthorDto, TitleFranchiseDto } from "./title-relations.dto.js";
import { TitleThemeDto } from "./title-theme.dto.js";

export class TitleDto {
  @ApiProperty({ example: "cm0title000000000000000000" })
  id!: string;

  @ApiProperty({ example: "evangelion" })
  slug!: string;

  @ApiProperty({
    enum: MediaKind,
    example: "ANIME",
    description: "Тип медиа: аниме или манга",
  })
  kind!: MediaKind;

  @ApiProperty({ example: "Евангелион" })
  title!: string;

  @ApiProperty({ example: "Neon Genesis Evangelion" })
  original!: string;

  @ApiProperty({ example: "Shinsei Evangelion" })
  romaji!: string;

  @ApiProperty({ example: 1995 })
  year!: number;

  @ApiProperty({ enum: Season, nullable: true, example: "FALL" })
  season!: Season | null;

  @ApiProperty({ enum: TitleFormat, example: "TV_SERIES" })
  format!: TitleFormat;

  @ApiProperty({ example: 26 })
  episodesCount!: number;

  @ApiProperty({
    type: Number,
    nullable: true,
    example: 5,
    description:
      "Число уже вышедших эпизодов или глав; null для завершённых тайтлов",
  })
  releasedEpisodesCount!: number | null;

  @ApiProperty({ enum: AiringStatus, example: "RELEASED" })
  airingStatus!: AiringStatus;

  @ApiProperty({ enum: AgeRating, example: "R" })
  ageRating!: AgeRating;

  @ApiProperty({ enum: SourceType, example: "ORIGINAL" })
  source!: SourceType;

  @ApiProperty({
    description: "Дата последнего обновления карточки каталога (YYYY-MM-DD)",
    format: "date",
    example: "2026-12-18",
  })
  catalogUpdatedAt!: string;

  @ApiProperty({
    example: "История о пилотах, ангелах и о том, как трудно подпустить кого-то ближе.",
  })
  logline!: string;

  @ApiProperty({ type: [String], example: ["апокалипсис", "религия"] })
  tags!: string[];

  @ApiProperty({ type: [String], example: ["меха", "психология", "драма"] })
  genres!: string[];

  @ApiProperty({ type: [String], example: ["Gainax"] })
  studios!: string[];

  @ApiProperty({ enum: ExhibitStatus, example: "READY" })
  exhibitStatus!: ExhibitStatus;

  @ApiProperty({ type: ReaderRatingDto })
  readerRating!: ReaderRatingDto;

  @ApiProperty({
    type: String,
    nullable: true,
    description:
      "URL обложки-изображения. Если не задан, используется стандартный fallback.",
    example: "/covers/evangelion.jpg",
  })
  coverImageUrl!: string | null;

  @ApiProperty({ type: TitleThemeDto })
  theme!: TitleThemeDto;
}

export class TitleSummaryDto extends TitleDto {}

export class TitleDetailDto extends TitleDto {
  @ApiProperty({ type: [TitleCharacterDto] })
  characters!: TitleCharacterDto[];

  @ApiProperty({ type: [TitleAuthorDto] })
  authors!: TitleAuthorDto[];

  @ApiProperty({ type: [TitleFranchiseDto] })
  franchises!: TitleFranchiseDto[];
}
