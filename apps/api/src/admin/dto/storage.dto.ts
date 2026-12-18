import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";
import { IsIn, IsOptional, IsString, MaxLength } from "class-validator";

import {
  ADMIN_IMAGE_FOLDERS,
  type AdminImageFolder,
} from "../../storage/storage.constants.js";

export class UploadImageQueryDto {
  @ApiPropertyOptional({
    enum: ADMIN_IMAGE_FOLDERS,
    default: "media",
    description: "Папка, в которую складывается изображение",
  })
  @IsOptional()
  @IsIn(ADMIN_IMAGE_FOLDERS)
  folder?: AdminImageFolder;
}

export class StoredImageDto {
  @ApiProperty({ example: "covers/6a8e2f3e-0d2a-4b4f-b7a3-8f1f5c9b3c11.jpg" })
  key!: string;

  @ApiProperty({ example: "/api/v1/media/covers/6a8e2f3e-0d2a-4b4f-b7a3-8f1f5c9b3c11.jpg" })
  url!: string;

  @ApiProperty({ example: "image/jpeg" })
  contentType!: string;

  @ApiProperty({ example: 184320 })
  size!: number;
}

export class StoredObjectDto {
  @ApiProperty({ example: "covers/6a8e2f3e-0d2a-4b4f-b7a3-8f1f5c9b3c11.jpg" })
  key!: string;

  @ApiProperty({ example: "/api/v1/media/covers/6a8e2f3e-0d2a-4b4f-b7a3-8f1f5c9b3c11.jpg" })
  url!: string;

  @ApiProperty({ example: 184320 })
  size!: number;

  @ApiProperty({ format: "date-time", example: "2026-12-18T20:40:00.000Z" })
  lastModified!: string;
}

export class StoredObjectListDto {
  @ApiProperty({ type: [StoredObjectDto] })
  items!: StoredObjectDto[];
}

export class ListStorageObjectsQueryDto {
  @ApiPropertyOptional({
    description: "Префикс ключа, например covers/",
    maxLength: 160,
  })
  @IsOptional()
  @IsString()
  @MaxLength(160)
  prefix?: string;
}

export class DeleteStorageObjectQueryDto {
  @ApiProperty({ description: "Ключ объекта", example: "covers/6a8e2f3e-0d2a-4b4f-b7a3-8f1f5c9b3c11.jpg" })
  @IsString()
  @MaxLength(200)
  key!: string;
}
