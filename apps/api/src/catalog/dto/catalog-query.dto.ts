import { ApiPropertyOptional } from "@nestjs/swagger";
import { Transform, Type } from "class-transformer";
import {
  IsBoolean,
  IsEnum,
  IsIn,
  IsInt,
  IsOptional,
  IsString,
  Max,
  MaxLength,
  Min,
} from "class-validator";

import {
  AgeRating,
  AiringStatus,
  ExhibitStatus,
  MediaKind,
  Season,
  SourceType,
  TitleFormat,
} from "../../generated/prisma/client.js";

export const CATALOG_SORTS = [
  "shelf",
  "rating",
  "popularity",
  "title",
  "year",
  "episodes",
  "updated",
] as const;
export type CatalogSort = (typeof CATALOG_SORTS)[number];

export class CatalogQueryDto {
  @ApiPropertyOptional({
    enum: MediaKind,
    description:
      "Тип медиа. Если не указан, возвращаются тайтлы всех типов; аниме-разделы передают ANIME.",
  })
  @IsOptional()
  @IsEnum(MediaKind)
  kind?: MediaKind;

  @ApiPropertyOptional({
    description:
      "Поиск по названию, оригинальному названию, романизации, жанру, тегу или студии",
    maxLength: 120,
  })
  @IsOptional()
  @IsString()
  @MaxLength(120)
  search?: string;

  @ApiPropertyOptional({
    description:
      "Названия жанров через запятую. Совпадение по любому из выбранных жанров.",
    maxLength: 400,
  })
  @IsOptional()
  @IsString()
  @MaxLength(400)
  genre?: string;

  @ApiPropertyOptional({
    description:
      "Названия тегов через запятую. Совпадение по любому из выбранных тегов.",
    maxLength: 400,
  })
  @IsOptional()
  @IsString()
  @MaxLength(400)
  tag?: string;

  @ApiPropertyOptional({ enum: Season })
  @IsOptional()
  @IsEnum(Season)
  season?: Season;

  @ApiPropertyOptional({ minimum: 1900, maximum: 2100 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1900)
  @Max(2100)
  year?: number;

  @ApiPropertyOptional({
    description:
      "Названия студий через запятую. Совпадение по любой из выбранных студий.",
    maxLength: 300,
  })
  @IsOptional()
  @IsString()
  @MaxLength(300)
  studio?: string;

  @ApiPropertyOptional({ enum: AiringStatus })
  @IsOptional()
  @IsEnum(AiringStatus)
  airingStatus?: AiringStatus;

  @ApiPropertyOptional({ enum: SourceType })
  @IsOptional()
  @IsEnum(SourceType)
  source?: SourceType;

  @ApiPropertyOptional({ enum: AgeRating })
  @IsOptional()
  @IsEnum(AgeRating)
  ageRating?: AgeRating;

  @ApiPropertyOptional({ enum: TitleFormat })
  @IsOptional()
  @IsEnum(TitleFormat)
  format?: TitleFormat;

  @ApiPropertyOptional({ enum: ExhibitStatus })
  @IsOptional()
  @IsEnum(ExhibitStatus)
  exhibitStatus?: ExhibitStatus;

  @ApiPropertyOptional({
    type: Boolean,
    description: "Только тайтлы на кураторской полке главной страницы",
  })
  @IsOptional()
  @Transform(({ value }) => {
    if (value === "true") return true;
    if (value === "false") return false;
    return value;
  })
  @IsBoolean()
  onShelf?: boolean;

  @ApiPropertyOptional({
    enum: [...CATALOG_SORTS],
    default: "shelf",
    description:
      "Сортировка: shelf — порядок полки, rating — по рейтингу, popularity — по популярности, title — по алфавиту, year — по году выхода (новые сначала), episodes — по числу серий, updated — по дате обновления карточки (новые сначала)",
  })
  @IsOptional()
  @IsIn([...CATALOG_SORTS])
  sort?: CatalogSort;

  @ApiPropertyOptional({ minimum: 1, default: 1 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  page: number = 1;

  @ApiPropertyOptional({ minimum: 1, maximum: 100, default: 24 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(100)
  pageSize: number = 24;
}
