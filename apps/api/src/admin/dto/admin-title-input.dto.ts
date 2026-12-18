import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";
import { Type } from "class-transformer";
import {
  ArrayMaxSize,
  IsArray,
  IsBoolean,
  IsEnum,
  IsInt,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  Matches,
  Max,
  MaxLength,
  Min,
  ValidateNested,
} from "class-validator";

import {
  AgeRating,
  AiringStatus,
  CoverMotif,
  ExhibitStatus,
  MediaKind,
  PublishStatus,
  Season,
  SourceType,
  TitleFormat,
} from "../../generated/prisma/client.js";

const HEX_COLOR = /^#[0-9a-fA-F]{6}$/u;
const SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/u;
const DATE_ONLY = /^\d{4}-\d{2}-\d{2}$/u;

export class AdminTitleThemeInputDto {
  @ApiProperty({ example: "#0c0613" })
  @Matches(HEX_COLOR, { message: "Цвет должен быть в формате #RRGGBB" })
  bg!: string;

  @ApiProperty({ example: "#f2ede2" })
  @Matches(HEX_COLOR, { message: "Цвет должен быть в формате #RRGGBB" })
  ink!: string;

  @ApiProperty({ example: "#ff4a2a" })
  @Matches(HEX_COLOR, { message: "Цвет должен быть в формате #RRGGBB" })
  accent!: string;

  @ApiProperty({ example: "#c6ff33" })
  @Matches(HEX_COLOR, { message: "Цвет должен быть в формате #RRGGBB" })
  accent2!: string;

  @ApiProperty({ example: "#170d27" })
  @Matches(HEX_COLOR, { message: "Цвет должен быть в формате #RRGGBB" })
  surface!: string;

  @ApiProperty({ example: "#9e90b3" })
  @Matches(HEX_COLOR, { message: "Цвет должен быть в формате #RRGGBB" })
  muted!: string;
}

export class AdminEditorialAxisInputDto {
  @ApiProperty({ example: "Атмосфера" })
  @IsString()
  @IsNotEmpty()
  @MaxLength(80)
  label!: string;

  @ApiProperty({ example: 10 })
  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0)
  @Max(10)
  value!: number;
}

export class AdminEditorialReviewInputDto {
  @ApiProperty({ example: 9.4 })
  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0)
  @Max(10)
  score!: number;

  @ApiProperty({ example: "Честнее, чем хочется, и нежнее, чем кажется." })
  @IsString()
  @IsNotEmpty()
  @MaxLength(300)
  headline!: string;

  @ApiProperty({ example: "Текст редакционного вердикта." })
  @IsString()
  @IsNotEmpty()
  @MaxLength(5000)
  note!: string;

  @ApiProperty({
    example: "2026-11-02",
    description: "Дата завершения просмотра в формате YYYY-MM-DD",
  })
  @Matches(DATE_ONLY, {
    message: "Дата должна быть в формате YYYY-MM-DD",
  })
  finishedAt!: string;

  @ApiPropertyOptional({ type: [AdminEditorialAxisInputDto] })
  @IsOptional()
  @IsArray()
  @ArrayMaxSize(12)
  @ValidateNested({ each: true })
  @Type(() => AdminEditorialAxisInputDto)
  axes?: AdminEditorialAxisInputDto[];
}

export class AdminTitleCharacterInputDto {
  @ApiProperty({ example: "shinji" })
  @IsString()
  @MaxLength(80)
  @Matches(SLUG, {
    message: "Идентификатор персонажа должен быть slug-строкой",
  })
  slug!: string;

  @ApiProperty({ example: "Синдзи Икари" })
  @IsString()
  @IsNotEmpty()
  @MaxLength(200)
  name!: string;

  @ApiProperty({ example: "Shinji Ikari" })
  @IsString()
  @IsNotEmpty()
  @MaxLength(200)
  originalName!: string;

  @ApiProperty({ example: "Пилот Евы-01" })
  @IsString()
  @IsNotEmpty()
  @MaxLength(200)
  role!: string;

  @ApiProperty({ example: "СИНХРОНИЗАЦИЯ 41 → 79%" })
  @IsString()
  @IsNotEmpty()
  @MaxLength(200)
  spec!: string;

  @ApiProperty({ example: "#6aa8ff" })
  @Matches(HEX_COLOR, { message: "Цвет должен быть в формате #RRGGBB" })
  accent!: string;

  @ApiProperty({ example: "«Я не хочу быть нужным. Но, наверное, всё-таки хочу»." })
  @IsString()
  @IsNotEmpty()
  @MaxLength(1000)
  quote!: string;

  @ApiProperty({ example: "Краткая характеристика персонажа." })
  @IsString()
  @IsNotEmpty()
  @MaxLength(2000)
  note!: string;

  @ApiPropertyOptional({
    type: String,
    nullable: true,
    description: "URL изображения персонажа",
    example: "/api/v1/media/characters/6a8e2f3e-0d2a-4b4f-b7a3-8f1f5c9b3c11.jpg",
  })
  @IsOptional()
  @IsString()
  @MaxLength(500)
  imageUrl?: string | null;
}

export class CreateAdminTitleDto {
  @ApiProperty({ example: "new-title" })
  @IsString()
  @MaxLength(120)
  @Matches(SLUG, { message: "Slug должен состоять из латиницы, цифр и дефисов" })
  slug!: string;

  @ApiPropertyOptional({ enum: MediaKind, default: MediaKind.ANIME })
  @IsOptional()
  @IsEnum(MediaKind)
  kind?: MediaKind;

  @ApiProperty({ example: "Новый тайтл" })
  @IsString()
  @IsNotEmpty()
  @MaxLength(200)
  title!: string;

  @ApiProperty({ example: "New Title" })
  @IsString()
  @IsNotEmpty()
  @MaxLength(200)
  original!: string;

  @ApiProperty({ example: "New Title" })
  @IsString()
  @IsNotEmpty()
  @MaxLength(200)
  romaji!: string;

  @ApiProperty({ minimum: 1900, maximum: 2100, example: 2026 })
  @IsInt()
  @Min(1900)
  @Max(2100)
  year!: number;

  @ApiPropertyOptional({ enum: Season, nullable: true, example: null })
  @IsOptional()
  @IsEnum(Season)
  season?: Season | null;

  @ApiProperty({ enum: TitleFormat, example: TitleFormat.TV_SERIES })
  @IsEnum(TitleFormat)
  format!: TitleFormat;

  @ApiProperty({ example: "12 эпизодов" })
  @IsString()
  @IsNotEmpty()
  @MaxLength(120)
  episodes!: string;

  @ApiProperty({ minimum: 0, example: 12 })
  @IsInt()
  @Min(0)
  episodesCount!: number;

  @ApiPropertyOptional({
    enum: AiringStatus,
    default: AiringStatus.RELEASED,
  })
  @IsOptional()
  @IsEnum(AiringStatus)
  airingStatus?: AiringStatus;

  @ApiPropertyOptional({ enum: AgeRating, default: AgeRating.PG13 })
  @IsOptional()
  @IsEnum(AgeRating)
  ageRating?: AgeRating;

  @ApiPropertyOptional({ enum: SourceType, default: SourceType.ORIGINAL })
  @IsOptional()
  @IsEnum(SourceType)
  source?: SourceType;

  @ApiPropertyOptional({ minimum: 0, default: 0, example: 60 })
  @IsOptional()
  @IsInt()
  @Min(0)
  popularity?: number;

  @ApiProperty({ example: "Краткое описание тайтла." })
  @IsString()
  @IsNotEmpty()
  @MaxLength(1000)
  logline!: string;

  @ApiPropertyOptional({
    minimum: 1,
    description: "Позиция на полке. Если не указана, будет назначена следующей.",
  })
  @IsOptional()
  @IsInt()
  @Min(1)
  order?: number;

  @ApiPropertyOptional({ enum: PublishStatus, default: PublishStatus.DRAFT })
  @IsOptional()
  @IsEnum(PublishStatus)
  publishStatus?: PublishStatus;

  @ApiPropertyOptional({
    enum: ExhibitStatus,
    default: ExhibitStatus.IN_PROGRESS,
  })
  @IsOptional()
  @IsEnum(ExhibitStatus)
  exhibitStatus?: ExhibitStatus;

  @ApiPropertyOptional({ default: false })
  @IsOptional()
  @IsBoolean()
  onShelf?: boolean;

  @ApiPropertyOptional({
    type: String,
    nullable: true,
    example: "/covers/new-title.jpg",
  })
  @IsOptional()
  @IsString()
  @MaxLength(500)
  coverImageUrl?: string | null;

  @ApiPropertyOptional({ enum: CoverMotif, default: CoverMotif.DEFAULT })
  @IsOptional()
  @IsEnum(CoverMotif)
  coverMotif?: CoverMotif;

  @ApiProperty({ type: AdminTitleThemeInputDto })
  @ValidateNested()
  @Type(() => AdminTitleThemeInputDto)
  theme!: AdminTitleThemeInputDto;

  @ApiPropertyOptional({ type: [String], example: ["драма", "фэнтези"] })
  @IsOptional()
  @IsArray()
  @ArrayMaxSize(30)
  @IsString({ each: true })
  @MaxLength(80, { each: true })
  genres?: string[];

  @ApiPropertyOptional({ type: [String], example: ["путешествие"] })
  @IsOptional()
  @IsArray()
  @ArrayMaxSize(30)
  @IsString({ each: true })
  @MaxLength(80, { each: true })
  tags?: string[];

  @ApiPropertyOptional({ type: [String], example: ["Studio Name"] })
  @IsOptional()
  @IsArray()
  @ArrayMaxSize(30)
  @IsString({ each: true })
  @MaxLength(80, { each: true })
  studios?: string[];

  @ApiPropertyOptional({ type: AdminEditorialReviewInputDto })
  @IsOptional()
  @ValidateNested()
  @Type(() => AdminEditorialReviewInputDto)
  editorialReview?: AdminEditorialReviewInputDto;

  @ApiPropertyOptional({ type: [AdminTitleCharacterInputDto] })
  @IsOptional()
  @IsArray()
  @ArrayMaxSize(20)
  @ValidateNested({ each: true })
  @Type(() => AdminTitleCharacterInputDto)
  characters?: AdminTitleCharacterInputDto[];
}
