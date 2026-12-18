import { ApiProperty } from "@nestjs/swagger";

export class TitleThemeDto {
  @ApiProperty({ example: "#0c0613" })
  bg!: string;

  @ApiProperty({ example: "#f2ede2" })
  ink!: string;

  @ApiProperty({ example: "#ff4a2a" })
  accent!: string;

  @ApiProperty({ example: "#c6ff33" })
  accent2!: string;

  @ApiProperty({ example: "#170d27" })
  surface!: string;

  @ApiProperty({ example: "#9e90b3" })
  muted!: string;
}
