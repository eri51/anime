import { ApiPropertyOptional } from "@nestjs/swagger";
import { IsEnum, IsOptional } from "class-validator";

import { MediaKind } from "../../generated/prisma/client.js";

export class CatalogFacetsQueryDto {
  @ApiPropertyOptional({
    enum: MediaKind,
    description:
      "Тип медиа, для которого считаются фасеты. Если не указан, учитываются все типы.",
  })
  @IsOptional()
  @IsEnum(MediaKind)
  kind?: MediaKind;
}
