import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";
import { Type } from "class-transformer";
import {
  IsIn,
  IsInt,
  IsOptional,
  IsString,
  Max,
  MaxLength,
  Min,
} from "class-validator";

export const ADMIN_RELATION_TYPES = ["genres", "tags", "studios"] as const;
export type AdminRelationType = (typeof ADMIN_RELATION_TYPES)[number];

export class AdminRelationsQueryDto {
  @ApiProperty({
    enum: [...ADMIN_RELATION_TYPES],
    description: "Тип связи: жанры, теги или студии",
  })
  @IsIn([...ADMIN_RELATION_TYPES])
  type!: AdminRelationType;

  @ApiPropertyOptional({
    maxLength: 120,
    description: "Поиск по названию без учёта регистра",
  })
  @IsOptional()
  @IsString()
  @MaxLength(120)
  search?: string;

  @ApiPropertyOptional({ minimum: 1, maximum: 50, default: 20 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(50)
  limit: number = 20;
}

export class AdminRelationListDto {
  @ApiProperty({
    type: [String],
    example: ["Драма", "Комедия"],
  })
  items!: string[];
}
