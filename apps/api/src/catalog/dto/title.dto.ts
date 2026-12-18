import { ApiProperty } from "@nestjs/swagger";

import {
  AgeRating,
  AiringStatus,
  CoverMotif,
  ExhibitStatus,
  MediaKind,
  Season,
  SourceType,
  TitleFormat,
} from "../../generated/prisma/client.js";
import { EditorialReviewDto, EditorialReviewSummaryDto } from "./editorial-review.dto.js";
import { TitleCharacterDto } from "./title-character.dto.js";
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

  @ApiProperty({ example: 1 })
  order!: number;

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

  @ApiProperty({ example: "26 эпизодов" })
  episodes!: string;

  @ApiProperty({ example: 26 })
  episodesCount!: number;

  @ApiProperty({ enum: AiringStatus, example: "RELEASED" })
  airingStatus!: AiringStatus;

  @ApiProperty({ enum: AgeRating, example: "R" })
  ageRating!: AgeRating;

  @ApiProperty({ enum: SourceType, example: "ORIGINAL" })
  source!: SourceType;

  @ApiProperty({
    description: "Условный показатель популярности для сортировки (демо-данные)",
    example: 84,
  })
  popularity!: number;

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

  @ApiProperty({ enum: CoverMotif, example: "EVA" })
  coverMotif!: CoverMotif;

  @ApiProperty({
    type: String,
    nullable: true,
    description:
      "URL обложки-изображения. Если не задан, используется авторская CSS-обложка или fallback.",
    example: "/covers/evangelion.jpg",
  })
  coverImageUrl!: string | null;

  @ApiProperty({ type: TitleThemeDto })
  theme!: TitleThemeDto;
}

export class TitleSummaryDto extends TitleDto {
  @ApiProperty({ type: EditorialReviewSummaryDto })
  editorialReview!: EditorialReviewSummaryDto;
}

export class TitleDetailDto extends TitleDto {
  @ApiProperty({ type: EditorialReviewDto })
  editorialReview!: EditorialReviewDto;

  @ApiProperty({ type: [TitleCharacterDto] })
  characters!: TitleCharacterDto[];
}
