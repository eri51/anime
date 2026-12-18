import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from "@nestjs/common";

import { PublishStatus } from "../generated/prisma/client.js";
import { PrismaService } from "../prisma/prisma.service.js";
import { RatingsService } from "../ratings/ratings.service.js";
import { LibraryEntryStateDto, LibraryListResponseDto } from "./dto/library-entry.dto.js";
import { LibraryQueryDto } from "./dto/library-query.dto.js";
import { UpsertLibraryDto } from "./dto/upsert-library.dto.js";
import { libraryEntryInclude, toLibraryEntryDto } from "./library.mapper.js";
import type { LibraryEntryDto } from "./dto/library-entry.dto.js";

@Injectable()
export class LibraryService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly ratingsService: RatingsService,
  ) {}

  async listEntries(
    userId: string,
    query: LibraryQueryDto,
  ): Promise<LibraryListResponseDto> {
    const entries = await this.prisma.libraryEntry.findMany({
      where: {
        userId,
        ...(query.status ? { status: query.status } : {}),
      },
      include: libraryEntryInclude,
      orderBy: [{ updatedAt: "desc" }],
    });

    const ratings = await this.ratingsService.getUserRatingsByTitleIds(
      userId,
      entries.map((entry) => entry.titleId),
    );

    return {
      items: entries.map((entry) =>
        toLibraryEntryDto(entry, ratings.get(entry.titleId) ?? null),
      ),
    };
  }

  async getEntry(
    userId: string,
    titleId: string,
  ): Promise<LibraryEntryStateDto> {
    const entry = await this.prisma.libraryEntry.findUnique({
      where: { userId_titleId: { userId, titleId } },
      include: libraryEntryInclude,
    });

    if (!entry) {
      return { entry: null };
    }

    const rating = await this.ratingsService.getUserRating(userId, titleId);
    return { entry: toLibraryEntryDto(entry, rating) };
  }

  async upsertEntry(
    userId: string,
    titleId: string,
    dto: UpsertLibraryDto,
  ): Promise<LibraryEntryDto> {
    await this.assertPublishedTitle(titleId);

    const startedAt = this.parseDateOnly(dto.startedAt, "Дата начала");
    const finishedAt = this.parseDateOnly(dto.finishedAt, "Дата завершения");

    if (startedAt && finishedAt && startedAt.getTime() > finishedAt.getTime()) {
      throw new BadRequestException(
        "Дата начала не может быть позже даты завершения",
      );
    }

    const data = {
      status: dto.status,
      progress: dto.progress ?? null,
      startedAt,
      finishedAt,
    };

    const entry = await this.prisma.libraryEntry.upsert({
      where: { userId_titleId: { userId, titleId } },
      create: { userId, titleId, ...data },
      update: data,
      include: libraryEntryInclude,
    });

    const rating = await this.ratingsService.getUserRating(userId, titleId);
    return toLibraryEntryDto(entry, rating);
  }

  async deleteEntry(userId: string, titleId: string): Promise<void> {
    await this.prisma.libraryEntry.deleteMany({
      where: { userId, titleId },
    });
  }

  private parseDateOnly(
    value: string | null | undefined,
    label: string,
  ): Date | null {
    if (!value) return null;

    const date = new Date(`${value}T00:00:00.000Z`);
    if (
      Number.isNaN(date.getTime()) ||
      date.toISOString().slice(0, 10) !== value
    ) {
      throw new BadRequestException(
        `${label} должна быть существующей датой в формате YYYY-MM-DD`,
      );
    }

    return date;
  }

  private async assertPublishedTitle(titleId: string): Promise<void> {
    const title = await this.prisma.title.findFirst({
      where: {
        id: titleId,
        publishStatus: PublishStatus.PUBLISHED,
      },
      select: { id: true },
    });

    if (!title) {
      throw new NotFoundException("Тайтл не найден");
    }
  }
}
