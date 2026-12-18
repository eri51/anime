import { ApiProperty } from "@nestjs/swagger";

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
}
