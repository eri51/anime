import { ApiProperty } from "@nestjs/swagger";

export class TagFacetDto {
  @ApiProperty({ example: "психология" })
  name!: string;

  @ApiProperty({ description: "Количество опубликованных тайтлов с этим тегом", example: 2 })
  count!: number;
}
