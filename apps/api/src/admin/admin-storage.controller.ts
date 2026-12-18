import {
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  ParseFilePipe,
  FileTypeValidator,
  MaxFileSizeValidator,
  Post,
  Query,
  UploadedFile,
  UseGuards,
  UseInterceptors,
} from "@nestjs/common";
import { FileInterceptor } from "@nestjs/platform-express";
import {
  ApiBadRequestResponse,
  ApiBody,
  ApiConflictResponse,
  ApiConsumes,
  ApiCreatedResponse,
  ApiForbiddenResponse,
  ApiNoContentResponse,
  ApiNotFoundResponse,
  ApiOkResponse,
  ApiOperation,
  ApiPayloadTooLargeResponse,
  ApiTags,
  ApiUnauthorizedResponse,
} from "@nestjs/swagger";

import { AuthGuard } from "../auth/auth.guard.js";
import { Roles } from "../auth/roles.decorator.js";
import { RolesGuard } from "../auth/roles.guard.js";
import { UserRole } from "../generated/prisma/client.js";
import {
  IMAGE_MIME_PATTERN,
  MAX_IMAGE_BYTES,
} from "../storage/storage.constants.js";
import { AdminStorageService } from "./admin-storage.service.js";
import {
  DeleteStorageObjectQueryDto,
  ListStorageObjectsQueryDto,
  StoredImageDto,
  StoredObjectListDto,
  UploadImageQueryDto,
} from "./dto/storage.dto.js";

type UploadedImageFile = {
  buffer: Buffer;
  mimetype: string;
  size: number;
  originalname: string;
};

@ApiTags("admin")
@ApiUnauthorizedResponse({ description: "Нет активной сессии" })
@ApiForbiddenResponse({ description: "Требуется роль ADMIN" })
@UseGuards(AuthGuard, RolesGuard)
@Roles(UserRole.ADMIN)
@Controller({ path: "admin/storage", version: "1" })
export class AdminStorageController {
  constructor(private readonly adminStorageService: AdminStorageService) {}

  @Post("images")
  @UseInterceptors(
    FileInterceptor("file", {
      limits: { fileSize: MAX_IMAGE_BYTES },
    }),
  )
  @ApiConsumes("multipart/form-data")
  @ApiOperation({
    summary: "Загрузить изображение",
    description:
      "Принимает JPEG, PNG, WebP, GIF или AVIF до 8 МБ, сохраняет объект под случайным ключом и возвращает URL для карточек. По умолчанию папка media; для обложек и персонажей передайте folder=covers или folder=characters.",
  })
  @ApiBody({
    schema: {
      type: "object",
      required: ["file"],
      properties: {
        file: { type: "string", format: "binary" },
      },
    },
  })
  @ApiCreatedResponse({ type: StoredImageDto })
  @ApiBadRequestResponse({ description: "Пустой файл или неподдерживаемый формат" })
  @ApiPayloadTooLargeResponse({ description: "Файл больше 8 МБ" })
  upload(
    @UploadedFile(
      new ParseFilePipe({
        validators: [
          new MaxFileSizeValidator({
            maxSize: MAX_IMAGE_BYTES,
            errorMessage: "Изображение больше 8 МБ",
          }),
          new FileTypeValidator({
            fileType: IMAGE_MIME_PATTERN,
            overrideMimeType: true,
            errorMessage: "Поддерживаются JPEG, PNG, WebP, GIF и AVIF",
          }),
        ],
      }),
    )
    file: UploadedImageFile,
    @Query() query: UploadImageQueryDto,
  ): Promise<StoredImageDto> {
    return this.adminStorageService.uploadImage(file, query.folder);
  }

  @Get("objects")
  @ApiOperation({
    summary: "Список объектов хранилища",
    description: "Все загруженные изображения; можно отфильтровать по префиксу ключа, например covers/.",
  })
  @ApiOkResponse({ type: StoredObjectListDto })
  async list(
    @Query() query: ListStorageObjectsQueryDto,
  ): Promise<StoredObjectListDto> {
    return { items: await this.adminStorageService.listObjects(query.prefix) };
  }

  @Delete("objects")
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({
    summary: "Удалить объект",
    description:
      "Удаляет изображение, если оно не используется ни в одной карточке тайтла или персонажа.",
  })
  @ApiNoContentResponse({ description: "Объект удалён" })
  @ApiNotFoundResponse({ description: "Объект не найден" })
  @ApiConflictResponse({ description: "Объект используется в карточке" })
  async remove(@Query() query: DeleteStorageObjectQueryDto): Promise<void> {
    await this.adminStorageService.deleteObject(query.key);
  }
}
