import { ApiProperty } from "@nestjs/swagger";

export class ReaderRatingDto {
  @ApiProperty({
    type: Number,
    nullable: true,
    example: 8.4,
    description: "Средняя оценка по всем оценкам читателей",
  })
  average!: number | null;

  @ApiProperty({ example: 3, description: "Количество оценок читателей" })
  count!: number;
}
