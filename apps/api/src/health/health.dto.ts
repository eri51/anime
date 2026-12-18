import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";

export class DatabaseHealthDto {
  @ApiProperty({
    enum: ["up", "down"],
    example: "up",
  })
  status!: "up" | "down";

  @ApiPropertyOptional({
    description: "Время ответа базы данных в миллисекундах",
    example: 4,
  })
  latencyMs?: number;
}

export class HealthResponseDto {
  @ApiProperty({
    enum: ["ok", "error"],
    example: "ok",
  })
  status!: "ok" | "error";

  @ApiProperty({ example: "kadroteka-api" })
  service!: string;

  @ApiProperty({ type: DatabaseHealthDto })
  database!: DatabaseHealthDto;

  @ApiProperty({ example: "2026-12-18T10:00:00.000Z" })
  timestamp!: string;
}
