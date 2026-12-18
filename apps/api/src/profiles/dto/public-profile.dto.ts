import { ApiProperty } from "@nestjs/swagger";

import { LibraryStatus } from "../../generated/prisma/client.js";
import { LibraryEntryDto } from "../../library/dto/library-entry.dto.js";

export class ProfileStatusCountDto {
  @ApiProperty({ enum: LibraryStatus })
  status!: LibraryStatus;

  @ApiProperty({ example: 2 })
  count!: number;
}

export class ProfileStatsDto {
  @ApiProperty({
    example: 6,
    description: "Сколько опубликованных тайтлов в публичной коллекции",
  })
  total!: number;

  @ApiProperty({
    type: [ProfileStatusCountDto],
    description: "Распределение коллекции по статусам",
  })
  byStatus!: ProfileStatusCountDto[];

  @ApiProperty({
    example: 2,
    description: "Сколько тайтлов коллекции оценено",
  })
  rated!: number;

  @ApiProperty({
    type: Number,
    nullable: true,
    example: 8.7,
    description: "Средняя оценка по оценённым тайтлам коллекции",
  })
  averageRating!: number | null;
}

export class PublicProfileDto {
  @ApiProperty({ example: "anya" })
  username!: string;

  @ApiProperty({ example: "Аня" })
  displayName!: string;

  @ApiProperty({
    type: String,
    nullable: true,
    example: "/api/v1/media/avatars/6a8e2f3e-0d2a-4b4f-b7a3-8f1f5c9b3c11.png",
  })
  avatarUrl!: string | null;

  @ApiProperty({
    type: String,
    nullable: true,
    maxLength: 300,
    example: "Смотрю аниме по вечерам и собираю подборки.",
  })
  bio!: string | null;

  @ApiProperty({ format: "date-time", example: "2026-12-18T21:40:00.000Z" })
  createdAt!: string;

  @ApiProperty({ type: ProfileStatsDto })
  stats!: ProfileStatsDto;
}

export class PublicProfileCollectionDto {
  @ApiProperty({ type: PublicProfileDto })
  profile!: PublicProfileDto;

  @ApiProperty({ type: [LibraryEntryDto] })
  items!: LibraryEntryDto[];
}
