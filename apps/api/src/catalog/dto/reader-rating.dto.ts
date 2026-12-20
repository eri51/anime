import { ApiProperty } from "@nestjs/swagger";

export class ReaderRatingDto {
  @ApiProperty({
    type: Number,
    nullable: true,
    example: 8.4,
    description:
      "Взвешенная средняя оценка читателей с байесовским сглаживанием",
  })
  average!: number | null;

  @ApiProperty({ example: 3, description: "Количество оценок читателей" })
  count!: number;
}
