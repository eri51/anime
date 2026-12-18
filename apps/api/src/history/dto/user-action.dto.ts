import { ApiProperty } from "@nestjs/swagger";

import {
  LibraryStatus,
  MediaKind,
  UserActionType,
} from "../../generated/prisma/client.js";

export class HistoryTitleDto {
  @ApiProperty({ example: "cm0title000000000000000000" })
  id!: string;

  @ApiProperty({ example: "evangelion" })
  slug!: string;

  @ApiProperty({ example: "Евангелион" })
  title!: string;

  @ApiProperty({ enum: MediaKind, example: MediaKind.ANIME })
  kind!: MediaKind;

  @ApiProperty({ example: 26 })
  episodesCount!: number;
}

export class UserActionDto {
  @ApiProperty({ example: "cm0action000000000000000000" })
  id!: string;

  @ApiProperty({ enum: UserActionType })
  type!: UserActionType;

  @ApiProperty({
    type: HistoryTitleDto,
    nullable: true,
    description:
      "Тайтл, к которому относится действие; у действий аккаунта — null",
  })
  title!: HistoryTitleDto | null;

  @ApiProperty({
    enum: LibraryStatus,
    nullable: true,
    description: "Статус коллекции до действия",
  })
  fromStatus!: LibraryStatus | null;

  @ApiProperty({
    enum: LibraryStatus,
    nullable: true,
    description: "Статус коллекции после действия",
  })
  toStatus!: LibraryStatus | null;

  @ApiProperty({
    type: Number,
    nullable: true,
    description: "Прогресс после действия",
  })
  progress!: number | null;

  @ApiProperty({
    type: String,
    format: "date",
    nullable: true,
    description: "Дата начала после действия",
  })
  startedAt!: string | null;

  @ApiProperty({
    type: String,
    format: "date",
    nullable: true,
    description: "Дата завершения после действия",
  })
  finishedAt!: string | null;

  @ApiProperty({
    type: Number,
    nullable: true,
    description: "Средняя оценка до действия",
  })
  ratingBefore!: number | null;

  @ApiProperty({
    type: Number,
    nullable: true,
    description: "Средняя оценка после действия",
  })
  ratingAfter!: number | null;

  @ApiProperty({ format: "date-time" })
  createdAt!: string;
}

export class UserHistoryResponseDto {
  @ApiProperty({ type: [UserActionDto] })
  items!: UserActionDto[];
}
