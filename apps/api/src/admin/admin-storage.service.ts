import { ConflictException, Injectable } from "@nestjs/common";

import { PrismaService } from "../prisma/prisma.service.js";
import { ObjectStorageService } from "../storage/object-storage.service.js";
import type {
  StorageObjectSummary,
  StoredObject,
  UploadedImageBuffer,
} from "../storage/object-storage.service.js";
import type { ImageFolder } from "../storage/storage.constants.js";

@Injectable()
export class AdminStorageService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly storage: ObjectStorageService,
  ) {}

  uploadImage(
    file: UploadedImageBuffer,
    folder: ImageFolder | undefined,
  ): Promise<StoredObject> {
    return this.storage.uploadImage(file, folder ?? "media");
  }

  listObjects(prefix: string | undefined): Promise<StorageObjectSummary[]> {
    const normalized = prefix?.trim() || undefined;
    return this.storage.listObjects(normalized);
  }

  async deleteObject(key: string): Promise<void> {
    const parsed = this.storage.parseKey(key);
    const url = this.storage.objectUrl(parsed.key);
    const [titleCount, characterCount, authorCount, franchiseCount, avatarCount] =
      await Promise.all([
        this.prisma.title.count({ where: { coverImageUrl: url } }),
        this.prisma.character.count({ where: { imageUrl: url } }),
        this.prisma.author.count({ where: { imageUrl: url } }),
        this.prisma.franchise.count({ where: { coverImageUrl: url } }),
        this.prisma.user.count({ where: { avatarUrl: url } }),
      ]);

    if (
      titleCount + characterCount + authorCount + franchiseCount + avatarCount >
      0
    ) {
      throw new ConflictException(
        "Изображение используется в карточках или аватарах пользователей",
      );
    }

    await this.storage.deleteObject(parsed.key);
  }
}
