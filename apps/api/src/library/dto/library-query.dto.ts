import { ApiPropertyOptional } from "@nestjs/swagger";
import { IsEnum, IsOptional } from "class-validator";

import { LibraryStatus } from "../../generated/prisma/client.js";

export class LibraryQueryDto {
  @ApiPropertyOptional({
    enum: LibraryStatus,
    description: "Фильтр коллекции по статусу",
  })
  @IsOptional()
  @IsEnum(LibraryStatus, { message: "Недопустимый статус коллекции" })
  status?: LibraryStatus;
}
