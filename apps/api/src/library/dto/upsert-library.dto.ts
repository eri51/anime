import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";
import {
  IsEnum,
  IsInt,
  IsOptional,
  Matches,
  Min,
} from "class-validator";

import { LibraryStatus } from "../../generated/prisma/client.js";

const DATE_ONLY_PATTERN = /^\d{4}-\d{2}-\d{2}$/u;

export class UpsertLibraryDto {
  @ApiProperty({
    enum: LibraryStatus,
    example: LibraryStatus.IN_PROGRESS,
    description: "Статус тайтла в личной коллекции",
  })
  @IsEnum(LibraryStatus, { message: "Недопустимый статус коллекции" })
  status!: LibraryStatus;

  @ApiPropertyOptional({
    type: Number,
    nullable: true,
    minimum: 0,
    example: 12,
    description:
      "Просмотренные эпизоды или прочитанные главы. null убирает значение.",
  })
  @IsOptional()
  @IsInt({ message: "Прогресс должен быть целым числом" })
  @Min(0, { message: "Прогресс не может быть отрицательным" })
  progress?: number | null;

  @ApiPropertyOptional({
    type: String,
    format: "date",
    nullable: true,
    example: "2026-01-05",
    description: "Дата начала в формате YYYY-MM-DD. null убирает значение.",
  })
  @IsOptional()
  @Matches(DATE_ONLY_PATTERN, {
    message: "Дата начала должна быть в формате YYYY-MM-DD",
  })
  startedAt?: string | null;

  @ApiPropertyOptional({
    type: String,
    format: "date",
    nullable: true,
    example: null,
    description:
      "Дата завершения в формате YYYY-MM-DD. null убирает значение.",
  })
  @IsOptional()
  @Matches(DATE_ONLY_PATTERN, {
    message: "Дата завершения должна быть в формате YYYY-MM-DD",
  })
  finishedAt?: string | null;
}
