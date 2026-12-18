import { ApiProperty } from "@nestjs/swagger";

import {
  ExhibitStatus,
  MediaKind,
  PublishStatus,
  TitleFormat,
} from "../../generated/prisma/client.js";
import { PaginationMetaDto } from "../../catalog/dto/catalog-response.dto.js";
import { TitleDetailDto } from "../../catalog/dto/title.dto.js";

export class AdminTitleDto extends TitleDetailDto {
  @ApiProperty({ enum: PublishStatus, example: PublishStatus.DRAFT })
  publishStatus!: PublishStatus;

  @ApiProperty({ example: false })
  onShelf!: boolean;

  @ApiProperty({ format: "date-time" })
  createdAt!: string;

  @ApiProperty({ format: "date-time" })
  updatedAt!: string;
}

export class AdminTitleListItemDto {
  @ApiProperty({ example: "cm0title000000000000000000" })
  id!: string;

  @ApiProperty({ example: "new-title" })
  slug!: string;

  @ApiProperty({ example: "Новый тайтл" })
  title!: string;

  @ApiProperty({ example: "New Title" })
  original!: string;

  @ApiProperty({ enum: MediaKind, example: MediaKind.ANIME })
  kind!: MediaKind;

  @ApiProperty({ example: 2026 })
  year!: number;

  @ApiProperty({ enum: TitleFormat, example: TitleFormat.TV_SERIES })
  format!: TitleFormat;

  @ApiProperty({ enum: PublishStatus, example: PublishStatus.DRAFT })
  publishStatus!: PublishStatus;

  @ApiProperty({ enum: ExhibitStatus, example: ExhibitStatus.IN_PROGRESS })
  exhibitStatus!: ExhibitStatus;

  @ApiProperty({ example: false })
  onShelf!: boolean;

  @ApiProperty({ example: 12 })
  episodesCount!: number;

  @ApiProperty({
    format: "date",
    example: "2026-12-18",
    description: "Дата последнего обновления карточки каталога (YYYY-MM-DD)",
  })
  catalogUpdatedAt!: string;

  @ApiProperty({
    format: "date-time",
    description: "Техническое время последнего изменения записи",
  })
  updatedAt!: string;

  @ApiProperty({
    type: Number,
    nullable: true,
    example: 8,
    description: "Оценка редакционного вердикта; null, если вердикта нет",
  })
  reviewScore!: number | null;
}

export class AdminTitleListResponseDto {
  @ApiProperty({ type: [AdminTitleListItemDto] })
  items!: AdminTitleListItemDto[];

  @ApiProperty({ type: PaginationMetaDto })
  meta!: PaginationMetaDto;
}
