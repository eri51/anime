import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from "@nestjs/common";

import {
  PublishStatus,
  UserActionType,
} from "../generated/prisma/client.js";
import type {
  LibraryStatus,
  Prisma,
} from "../generated/prisma/client.js";
import { UserActionsService } from "../history/user-actions.service.js";
import { getReaderRatingContext } from "../catalog/reader-rating.js";
import { PrismaService } from "../prisma/prisma.service.js";
import { RatingsService } from "../ratings/ratings.service.js";
import { LibraryEntryStateDto, LibraryListResponseDto } from "./dto/library-entry.dto.js";
import { LibraryQueryDto } from "./dto/library-query.dto.js";
import { UpsertLibraryDto } from "./dto/upsert-library.dto.js";
import { libraryEntryInclude, toLibraryEntryDto } from "./library.mapper.js";
import { resolveLibraryEntryStateAfterUpsert } from "./library-status.js";
import type { LibraryEntryDto } from "./dto/library-entry.dto.js";

type EntrySnapshot = {
  status: LibraryStatus;
  progress: number | null;
  startedAt: Date | null;
  finishedAt: Date | null;
};

@Injectable()
export class LibraryService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly ratingsService: RatingsService,
    private readonly userActions: UserActionsService,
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

    const [ratings, ratingContext] = await Promise.all([
      this.ratingsService.getUserRatingsByTitleIds(
        userId,
        entries.map((entry) => entry.titleId),
      ),
      getReaderRatingContext(this.prisma),
    ]);

    return {
      items: entries.map((entry) =>
        toLibraryEntryDto(
          entry,
          ratings.get(entry.titleId) ?? null,
          ratingContext,
        ),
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

    const [rating, ratingContext] = await Promise.all([
      this.ratingsService.getUserRating(userId, titleId),
      getReaderRatingContext(this.prisma),
    ]);
    return { entry: toLibraryEntryDto(entry, rating, ratingContext) };
  }

  async upsertEntry(
    userId: string,
    titleId: string,
    dto: UpsertLibraryDto,
  ): Promise<LibraryEntryDto> {
    const title = await this.assertPublishedTitle(titleId);

    const startedAt = this.parseDateOnly(dto.startedAt, "Дата начала");
    const finishedAt = this.parseDateOnly(dto.finishedAt, "Дата завершения");

    if (startedAt && finishedAt && startedAt.getTime() > finishedAt.getTime()) {
      throw new BadRequestException(
        "Дата начала не может быть позже даты завершения",
      );
    }

    const progress = dto.progress ?? null;

    const entry = await this.prisma.$transaction(async (tx) => {
      const previous = await tx.libraryEntry.findUnique({
        where: { userId_titleId: { userId, titleId } },
        select: {
          status: true,
          progress: true,
          startedAt: true,
          finishedAt: true,
        },
      });

      const resolved = resolveLibraryEntryStateAfterUpsert({
        requestedStatus: dto.status,
        previousStatus: previous?.status ?? null,
        previousProgress: previous?.progress ?? null,
        nextProgress: progress,
        episodesCount: title.episodesCount,
      });

      const data = {
        status: resolved.status,
        progress: resolved.progress,
        startedAt,
        finishedAt,
      };

      const saved = await tx.libraryEntry.upsert({
        where: { userId_titleId: { userId, titleId } },
        create: { userId, titleId, ...data },
        update: data,
        include: libraryEntryInclude,
      });

      await this.recordEntryChanges(tx, userId, titleId, previous, saved);

      return saved;
    });

    const [rating, ratingContext] = await Promise.all([
      this.ratingsService.getUserRating(userId, titleId),
      getReaderRatingContext(this.prisma),
    ]);
    return toLibraryEntryDto(entry, rating, ratingContext);
  }

  async deleteEntry(userId: string, titleId: string): Promise<void> {
    await this.prisma.$transaction(async (tx) => {
      const previous = await tx.libraryEntry.findUnique({
        where: { userId_titleId: { userId, titleId } },
        select: {
          status: true,
          progress: true,
          startedAt: true,
          finishedAt: true,
        },
      });

      if (!previous) return;

      await tx.libraryEntry.delete({
        where: { userId_titleId: { userId, titleId } },
      });

      await this.userActions.record(
        {
          userId,
          type: UserActionType.LIBRARY_REMOVED,
          titleId,
          fromStatus: previous.status,
          progress: previous.progress,
          startedAt: previous.startedAt,
          finishedAt: previous.finishedAt,
        },
        tx,
      );
    });
  }

  private async recordEntryChanges(
    client: Prisma.TransactionClient,
    userId: string,
    titleId: string,
    previous: EntrySnapshot | null,
    next: EntrySnapshot,
  ): Promise<void> {
    if (!previous) {
      await this.userActions.record(
        {
          userId,
          type: UserActionType.LIBRARY_ADDED,
          titleId,
          toStatus: next.status,
          progress: next.progress,
          startedAt: next.startedAt,
          finishedAt: next.finishedAt,
        },
        client,
      );
      return;
    }

    const progressChanged = previous.progress !== next.progress;
    const statusChanged = previous.status !== next.status;
    const datesChanged =
      this.dateChanged(previous.startedAt, next.startedAt) ||
      this.dateChanged(previous.finishedAt, next.finishedAt);

    if (progressChanged) {
      await this.userActions.record(
        {
          userId,
          type: UserActionType.LIBRARY_PROGRESS_UPDATED,
          titleId,
          fromStatus: previous.status,
          toStatus: next.status,
          progress: next.progress,
        },
        client,
      );
    } else if (statusChanged) {
      await this.userActions.record(
        {
          userId,
          type: UserActionType.LIBRARY_STATUS_CHANGED,
          titleId,
          fromStatus: previous.status,
          toStatus: next.status,
        },
        client,
      );
    }

    if (datesChanged) {
      await this.userActions.record(
        {
          userId,
          type: UserActionType.LIBRARY_DATES_UPDATED,
          titleId,
          startedAt: next.startedAt,
          finishedAt: next.finishedAt,
        },
        client,
      );
    }
  }

  private dateChanged(previous: Date | null, next: Date | null): boolean {
    return (previous?.getTime() ?? null) !== (next?.getTime() ?? null);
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

  private async assertPublishedTitle(
    titleId: string,
  ): Promise<{ episodesCount: number }> {
    const title = await this.prisma.title.findFirst({
      where: {
        id: titleId,
        publishStatus: PublishStatus.PUBLISHED,
      },
      select: { episodesCount: true },
    });

    if (!title) {
      throw new NotFoundException("Тайтл не найден");
    }

    return title;
  }
}
