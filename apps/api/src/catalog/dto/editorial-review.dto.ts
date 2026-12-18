import { ApiProperty } from "@nestjs/swagger";

export class EditorialAxisDto {
  @ApiProperty({ example: "Атмосфера" })
  label!: string;

  @ApiProperty({ example: 9.5 })
  value!: number;
}

export class EditorialReviewSummaryDto {
  @ApiProperty({ example: 9.4 })
  score!: number;

  @ApiProperty({ example: "Честнее, чем хочется, и нежнее, чем кажется." })
  headline!: string;
}

export class EditorialReviewDto extends EditorialReviewSummaryDto {
  @ApiProperty({
    example: "Текст редакционного вердикта.",
  })
  note!: string;

  @ApiProperty({
    description: "Дата завершения просмотра в формате ISO 8601 (YYYY-MM-DD)",
    example: "2026-11-02",
  })
  finishedAt!: string;

  @ApiProperty({ type: [EditorialAxisDto] })
  axes!: EditorialAxisDto[];
}
