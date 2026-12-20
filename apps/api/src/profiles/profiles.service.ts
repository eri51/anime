import { Injectable, NotFoundException } from "@nestjs/common";

import {
  LibraryStatus,
  PublishStatus,
} from "../generated/prisma/client.js";
import { getReaderRatingContext } from "../catalog/reader-rating.js";
import type { LibraryEntryDto } from "../library/dto/library-entry.dto.js";
import { libraryEntryInclude, toLibraryEntryDto } from "../library/library.mapper.js";
import { PrismaService } from "../prisma/prisma.service.js";
import { RatingsService } from "../ratings/ratings.service.js";
import {
  PublicProfileCollectionDto,
  PublicProfileDto,
  ProfileStatsDto,
} from "./dto/public-profile.dto.js";

const LIBRARY_STATUS_ORDER = [
  LibraryStatus.PLANNED,
  LibraryStatus.IN_PROGRESS,
  LibraryStatus.COMPLETED,
  LibraryStatus.ON_HOLD,
  LibraryStatus.DROPPED,
] as const;

type PublicProfileUser = {
  id: string;
  username: string;
  displayName: string;
  avatarUrl: string | null;
  bio: string | null;
  profilePublic: boolean;
  createdAt: Date;
};

@Injectable()
export class ProfilesService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly ratingsService: RatingsService,
  ) {}

  async getPublicProfile(username: string): Promise<PublicProfileDto> {
    const user = await this.findPublicUser(username);
    const items = await this.loadPublicEntries(user.id);

    return this.toPublicProfile(user, items);
  }

  async getPublicCollection(
    username: string,
  ): Promise<PublicProfileCollectionDto> {
    const user = await this.findPublicUser(username);
    const items = await this.loadPublicEntries(user.id);

    return {
      profile: this.toPublicProfile(user, items),
      items,
    };
  }

  private async findPublicUser(
    username: string,
  ): Promise<PublicProfileUser> {
    const normalized = username.trim().toLowerCase();
    const user = await this.prisma.user.findUnique({
      where: { username: normalized },
      select: {
        id: true,
        username: true,
        displayName: true,
        avatarUrl: true,
        bio: true,
        profilePublic: true,
        createdAt: true,
      },
    });

    if (!user || !user.profilePublic || !user.username) {
      throw new NotFoundException("Профиль не найден");
    }

    return { ...user, username: user.username };
  }

  private async loadPublicEntries(
    userId: string,
  ): Promise<LibraryEntryDto[]> {
    const entries = await this.prisma.libraryEntry.findMany({
      where: {
        userId,
        title: { publishStatus: PublishStatus.PUBLISHED },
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

    return entries.map((entry) =>
      toLibraryEntryDto(
        entry,
        ratings.get(entry.titleId) ?? null,
        ratingContext,
      ),
    );
  }

  private toPublicProfile(
    user: PublicProfileUser,
    items: LibraryEntryDto[],
  ): PublicProfileDto {
    return {
      username: user.username,
      displayName: user.displayName,
      avatarUrl: user.avatarUrl,
      bio: user.bio,
      createdAt: user.createdAt.toISOString(),
      stats: this.buildStats(items),
    };
  }

  private buildStats(items: LibraryEntryDto[]): ProfileStatsDto {
    const counts = new Map<LibraryStatus, number>(
      LIBRARY_STATUS_ORDER.map((status) => [status, 0]),
    );

    for (const item of items) {
      counts.set(item.status, (counts.get(item.status) ?? 0) + 1);
    }

    const ratedItems = items.filter((item) => item.rating !== null);
    const averageRating =
      ratedItems.length > 0
        ? ratedItems.reduce(
            (sum, item) => sum + (item.rating?.overall ?? 0),
            0,
          ) / ratedItems.length
        : null;

    return {
      total: items.length,
      byStatus: LIBRARY_STATUS_ORDER.map((status) => ({
        status,
        count: counts.get(status) ?? 0,
      })),
      rated: ratedItems.length,
      averageRating:
        averageRating === null
          ? null
          : Math.round(averageRating * 10) / 10,
    };
  }
}
