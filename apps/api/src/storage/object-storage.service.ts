import { randomUUID } from "node:crypto";
import { createReadStream } from "node:fs";
import { mkdir, readdir, stat, unlink, writeFile } from "node:fs/promises";
import {
  basename,
  extname,
  isAbsolute,
  relative,
  resolve,
} from "node:path";

import {
  BadRequestException,
  Injectable,
  InternalServerErrorException,
  NotFoundException,
} from "@nestjs/common";
import { ConfigService } from "@nestjs/config";

import {
  IMAGE_EXTENSION_MIME_TYPES,
  IMAGE_FILE_NAME_PATTERN,
  IMAGE_FOLDERS,
  IMAGE_MIME_EXTENSIONS,
  type ImageFolder,
} from "./storage.constants.js";

export type StoredObject = {
  key: string;
  url: string;
  contentType: string;
  size: number;
};

export type StorageObjectSummary = {
  key: string;
  url: string;
  size: number;
  lastModified: string;
};

export type StoredFile = {
  path: string;
  contentType: string;
  size: number;
};

export type UploadedImageBuffer = {
  buffer: Buffer;
  mimetype: string;
  size: number;
};

@Injectable()
export class ObjectStorageService {
  private readonly root: string;

  constructor(config: ConfigService) {
    const configured = config.get<string>("STORAGE_DIR")?.trim() || "storage";
    this.root = resolve(process.cwd(), configured);
  }

  async uploadImage(
    file: UploadedImageBuffer,
    folder: ImageFolder,
  ): Promise<StoredObject> {
    this.assertSafeFolder(folder);
    const extension = IMAGE_MIME_EXTENSIONS[file.mimetype];
    if (!extension) {
      throw new BadRequestException(
        "Поддерживаются JPEG, PNG, WebP, GIF и AVIF",
      );
    }

    await this.ensureRoot();
    const key = `${folder}/${randomUUID()}.${extension}`;
    const filePath = this.resolveKeyPath(key);

    try {
      await writeFile(filePath, file.buffer);
    } catch (error) {
      throw this.storageError(error, "Не удалось сохранить изображение");
    }

    return {
      key,
      url: this.objectUrl(key),
      contentType: file.mimetype,
      size: file.size,
    };
  }

  async listObjects(prefix?: string): Promise<StorageObjectSummary[]> {
    await this.ensureRoot();
    const objects: StorageObjectSummary[] = [];

    for (const folder of IMAGE_FOLDERS) {
      const folderPath = resolve(this.root, folder);
      let entries;

      try {
        entries = await readdir(folderPath, { withFileTypes: true });
      } catch (error) {
        if (this.isMissingFileError(error)) continue;
        throw this.storageError(error, "Не удалось прочитать хранилище");
      }

      for (const entry of entries) {
        if (!entry.isFile() || !IMAGE_FILE_NAME_PATTERN.test(entry.name)) {
          continue;
        }

        const key = `${folder}/${entry.name}`;
        if (prefix && !key.startsWith(prefix)) continue;

        try {
          const info = await stat(resolve(folderPath, entry.name));
          objects.push({
            key,
            url: this.objectUrl(key),
            size: info.size,
            lastModified: info.mtime.toISOString(),
          });
        } catch (error) {
          if (!this.isMissingFileError(error)) {
            throw this.storageError(error, "Не удалось прочитать файл");
          }
        }
      }
    }

    return objects.sort((left, right) =>
      right.lastModified.localeCompare(left.lastModified),
    );
  }

  async getObject(folder: string, filename: string): Promise<StoredFile> {
    this.assertSafeFolder(folder);
    this.assertSafeFilename(filename);

    const key = `${folder}/${filename}`;
    const filePath = this.resolveKeyPath(key);
    const extension = extname(filename).slice(1).toLowerCase();
    const contentType = IMAGE_EXTENSION_MIME_TYPES[extension];

    if (!contentType) {
      throw new NotFoundException("Объект не найден");
    }

    try {
      const info = await stat(filePath);
      if (!info.isFile()) throw new NotFoundException("Объект не найден");

      return {
        path: filePath,
        contentType,
        size: info.size,
      };
    } catch (error) {
      if (error instanceof NotFoundException) throw error;
      if (this.isMissingFileError(error)) {
        throw new NotFoundException("Объект не найден");
      }
      throw this.storageError(error, "Не удалось прочитать объект");
    }
  }

  async deleteObject(key: string): Promise<void> {
    const parsed = this.parseKey(key);
    const filePath = this.resolveKeyPath(parsed.key);

    try {
      await unlink(filePath);
    } catch (error) {
      if (this.isMissingFileError(error)) {
        throw new NotFoundException("Объект не найден");
      }
      throw this.storageError(error, "Не удалось удалить объект");
    }
  }

  objectUrl(key: string): string {
    return `/api/v1/media/${key}`;
  }

  readStream(file: StoredFile) {
    return createReadStream(file.path);
  }

  assertSafeFolder(folder: string): asserts folder is ImageFolder {
    if (!(IMAGE_FOLDERS as readonly string[]).includes(folder)) {
      throw new BadRequestException("Недопустимая папка изображения");
    }
  }

  parseKey(key: string): {
    key: string;
    folder: ImageFolder;
    filename: string;
  } {
    const normalized = key.trim();
    const separatorIndex = normalized.indexOf("/");

    if (separatorIndex === -1) {
      throw new BadRequestException("Ключ объекта должен содержать папку");
    }

    const folder = normalized.slice(0, separatorIndex);
    const filename = normalized.slice(separatorIndex + 1);
    this.assertSafeFolder(folder);
    this.assertSafeFilename(filename);

    if (basename(filename) !== filename) {
      throw new BadRequestException("Недопустимый ключ объекта");
    }

    return { key: `${folder}/${filename}`, folder, filename };
  }

  private assertSafeFilename(filename: string): void {
    if (
      basename(filename) !== filename ||
      !IMAGE_FILE_NAME_PATTERN.test(filename)
    ) {
      throw new BadRequestException("Недопустимое имя файла");
    }
  }

  private resolveKeyPath(key: string): string {
    const { folder, filename } = this.parseKey(key);
    const path = resolve(this.root, folder, filename);
    const relativePath = relative(this.root, path);

    if (
      relativePath === "" ||
      relativePath.startsWith("..") ||
      isAbsolute(relativePath)
    ) {
      throw new BadRequestException("Недопустимый путь объекта");
    }

    return path;
  }

  private async ensureRoot(): Promise<void> {
    await mkdir(this.root, { recursive: true });

    for (const folder of IMAGE_FOLDERS) {
      await mkdir(resolve(this.root, folder), { recursive: true });
    }
  }

  private isMissingFileError(error: unknown): boolean {
    return (
      typeof error === "object" &&
      error !== null &&
      "code" in error &&
      (error as { code?: string }).code === "ENOENT"
    );
  }

  private storageError(error: unknown, message: string): Error {
    if (error instanceof BadRequestException || error instanceof NotFoundException) {
      return error;
    }

    return new InternalServerErrorException(message);
  }
}
