import { ApiProperty } from "@nestjs/swagger";

import { TitleSummaryDto } from "./title.dto.js";

export class PaginationMetaDto {
  @ApiProperty({ example: 1 })
  page!: number;

  @ApiProperty({ example: 24 })
  pageSize!: number;

  @ApiProperty({ example: 6 })
  total!: number;

  @ApiProperty({ example: 1 })
  totalPages!: number;
}

export class TitleListResponseDto {
  @ApiProperty({ type: [TitleSummaryDto] })
  items!: TitleSummaryDto[];

  @ApiProperty({ type: PaginationMetaDto })
  meta!: PaginationMetaDto;
}
