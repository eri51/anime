import { ApiProperty } from "@nestjs/swagger";

import { LibraryStatus } from "../../generated/prisma/client.js";
import { TitleSummaryDto } from "../../catalog/dto/title.dto.js";
import { RatingDto } from "../../ratings/dto/rating.dto.js";

export class LibraryEntryDto {
  @ApiProperty({ example: "cm0libraryentry000000000000" })
  id!: string;

  @ApiProperty({ enum: LibraryStatus, example: LibraryStatus.IN_PROGRESS })
  status!: LibraryStatus;

  @ApiProperty({
    type: Number,
    nullable: true,
    minimum: 0,
    example: 12,
    description: "Просмотренные эпизоды или прочитанные главы",
  })
  progress!: number | null;

  @ApiProperty({
    type: String,
    nullable: true,
    format: "date",
    example: "2026-01-05",
    description: "Дата начала в формате YYYY-MM-DD",
  })
  startedAt!: string | null;

  @ApiProperty({
    type: String,
    nullable: true,
    format: "date",
    example: null,
    description: "Дата завершения в формате YYYY-MM-DD",
  })
  finishedAt!: string | null;

  @ApiProperty({
    format: "date-time",
    description: "Когда запись была добавлена в коллекцию",
  })
  createdAt!: string;

  @ApiProperty({ type: TitleSummaryDto })
  title!: TitleSummaryDto;

  @ApiProperty({
    type: RatingDto,
    nullable: true,
    description: "Личная оценка тайтла, если она уже выставлена",
  })
  rating!: RatingDto | null;

  @ApiProperty({ format: "date-time" })
  updatedAt!: string;
}

export class LibraryListResponseDto {
  @ApiProperty({ type: [LibraryEntryDto] })
  items!: LibraryEntryDto[];
}

export class LibraryEntryStateDto {
  @ApiProperty({
    type: LibraryEntryDto,
    nullable: true,
    description: "Запись коллекции или null, если тайтла в коллекции нет",
  })
  entry!: LibraryEntryDto | null;
}
