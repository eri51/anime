import {
  Controller,
  Get,
  Header,
  Param,
  StreamableFile,
} from "@nestjs/common";
import {
  ApiNotFoundResponse,
  ApiOkResponse,
  ApiOperation,
  ApiParam,
  ApiProduces,
  ApiTags,
} from "@nestjs/swagger";

import { ObjectStorageService } from "./object-storage.service.js";

@ApiTags("media")
@Controller({ path: "media", version: "1" })
export class MediaController {
  constructor(private readonly storage: ObjectStorageService) {}

  @Get(":folder/:filename")
  @Header("Cache-Control", "public, max-age=31536000, immutable")
  @Header("X-Content-Type-Options", "nosniff")
  @ApiOperation({
    summary: "Публичное изображение из хранилища",
  })
  @ApiProduces("image/jpeg", "image/png", "image/webp", "image/gif", "image/avif")
  @ApiParam({ name: "folder", enum: ["covers", "characters", "media"] })
  @ApiParam({ name: "filename", example: "0c0a1e5e-0000-4000-8000-000000000000.jpg" })
  @ApiOkResponse({ description: "Файл изображения" })
  @ApiNotFoundResponse({ description: "Изображение не найдено" })
  async get(
    @Param("folder") folder: string,
    @Param("filename") filename: string,
  ): Promise<StreamableFile> {
    const file = await this.storage.getObject(folder, filename);

    return new StreamableFile(this.storage.readStream(file), {
      type: file.contentType,
      length: file.size,
    });
  }
}
