import { Injectable, NotFoundException } from "@nestjs/common";

import {
  AgeRating,
  AiringStatus,
  MediaKind,
  Prisma,
  PublishStatus,
  Season,
  SourceType,
  TitleFormat,
} from "../generated/prisma/client.js";
import { PrismaService } from "../prisma/prisma.service.js";
import { toTitleDetail, toTitleSummary } from "./catalog.mapper.js";
import {
  titleDetailInclude,
  titlePopularityInclude,
  titleSummaryInclude,
} from "./catalog.queries.js";
import { CatalogFacetsDto } from "./dto/catalog-facets.dto.js";
import { buildReaderPopularity } from "./reader-popularity.js";
import { getReaderRatingContext } from "./reader-rating.js";
import { CatalogQueryDto, type CatalogSort } from "./dto/catalog-query.dto.js";
import { TitleListResponseDto } from "./dto/catalog-response.dto.js";
import { TitleDetailDto } from "./dto/title.dto.js";

const SEASON_ORDER: Season[] = [
  Season.WINTER,
  Season.SPRING,
  Season.SUMMER,
  Season.FALL,
];

const FORMAT_ORDER: TitleFormat[] = [
  TitleFormat.TV_SERIES,
  TitleFormat.MOVIE,
  TitleFormat.MANGA,
];

const AIRING_STATUS_ORDER: AiringStatus[] = [
  AiringStatus.ONGOING,
  AiringStatus.RELEASED,
  AiringStatus.ANNOUNCED,
];

const AGE_RATING_ORDER: AgeRating[] = [
  AgeRating.G,
  AgeRating.PG,
  AgeRating.PG13,
  AgeRating.R,
  AgeRating.R18,
];

const SOURCE_ORDER: SourceType[] = [
  SourceType.ORIGINAL,
  SourceType.MANGA,
  SourceType.LIGHT_NOVEL,
  SourceType.VISUAL_NOVEL,
  SourceType.NOVEL,
];

type RatedTitle = ReturnType<typeof toTitleSummary>;
type PopularityTitle = { title: RatedTitle; popularity: number };

function compareByPopularity(a: PopularityTitle, b: PopularityTitle): number {
  if (a.popularity !== b.popularity) {
    return b.popularity - a.popularity;
  }

  return a.title.title.localeCompare(b.title.title, "ru", {
    sensitivity: "base",
  });
}

function compareByReaderRating(a: RatedTitle, b: RatedTitle): number {
  const aRated = a.readerRating.count > 0 && a.readerRating.average !== null;
  const bRated = b.readerRating.count > 0 && b.readerRating.average !== null;

  if (aRated !== bRated) return aRated ? -1 : 1;

  if (aRated && bRated) {
    const byAverage = b.readerRating.average! - a.readerRating.average!;
    if (byAverage !== 0) return byAverage;
    if (b.readerRating.count !== a.readerRating.count) {
      return b.readerRating.count - a.readerRating.count;
    }
  }

  return a.title.localeCompare(b.title, "ru", { sensitivity: "base" });
}

@Injectable()
export class CatalogService {
  constructor(private readonly prisma: PrismaService) {}

  async listTitles(query: CatalogQueryDto): Promise<TitleListResponseDto> {
    const where = this.buildWhere(query);
    const page = query.page ?? 1;
    const pageSize = query.pageSize ?? 24;
    const skip = (page - 1) * pageSize;
    const sort = query.sort ?? "popularity";
    const ratingContext = await getReaderRatingContext(this.prisma);

    if (sort === "rating") {
      const [total, titles] = await this.prisma.$transaction([
        this.prisma.title.count({ where }),
        this.prisma.title.findMany({
          where,
          orderBy: [{ title: "asc" }],
          include: titleSummaryInclude,
        }),
      ]);
      const sorted = titles
        .map((title) => toTitleSummary(title, ratingContext))
        .sort(compareByReaderRating);

      return {
        items: sorted.slice(skip, skip + pageSize),
        meta: {
          page,
          pageSize,
          total,
          totalPages: Math.ceil(total / pageSize),
        },
      };
    }

    if (sort === "popularity") {
      const [total, titles] = await this.prisma.$transaction([
        this.prisma.title.count({ where }),
        this.prisma.title.findMany({
          where,
          orderBy: [{ title: "asc" }],
          include: titlePopularityInclude,
        }),
      ]);
      const sorted = titles
        .map((title) => ({
          title: toTitleSummary(title, ratingContext),
          popularity: buildReaderPopularity(title),
        }))
        .sort(compareByPopularity)
        .slice(skip, skip + pageSize)
        .map((item) => item.title);

      return {
        items: sorted,
        meta: {
          page,
          pageSize,
          total,
          totalPages: Math.ceil(total / pageSize),
        },
      };
    }

    const [total, titles] = await this.prisma.$transaction([
      this.prisma.title.count({ where }),
      this.prisma.title.findMany({
        where,
        orderBy: this.buildOrderBy(sort),
        skip,
        take: pageSize,
        include: titleSummaryInclude,
      }),
    ]);

    return {
      items: titles.map((title) => toTitleSummary(title, ratingContext)),
      meta: {
        page,
        pageSize,
        total,
        totalPages: Math.ceil(total / pageSize),
      },
    };
  }

  async getTitleBySlug(slug: string): Promise<TitleDetailDto> {
    const title = await this.prisma.title.findFirst({
      where: {
        slug,
        publishStatus: PublishStatus.PUBLISHED,
      },
      include: titleDetailInclude,
    });

    if (!title) {
      throw new NotFoundException("Тайтл не найден");
    }

    const ratingContext = await getReaderRatingContext(this.prisma);
    return toTitleDetail(title, ratingContext);
  }

  async listFacets(kind?: MediaKind): Promise<CatalogFacetsDto> {
    const publishedTitle: Prisma.TitleWhereInput = {
      publishStatus: PublishStatus.PUBLISHED,
      ...(kind ? { kind } : {}),
    };

    const [
      genres,
      tags,
      studios,
      years,
      seasons,
      formats,
      airingStatuses,
      ageRatings,
      sources,
    ] = await Promise.all([
      this.prisma.genre.findMany({
        where: {
          titles: {
            some: {
              title: publishedTitle,
            },
          },
        },
        select: {
          name: true,
          _count: {
            select: {
              titles: {
                where: { title: publishedTitle },
              },
            },
          },
        },
        orderBy: { name: "asc" },
      }),
      this.prisma.tag.findMany({
        where: {
          titles: {
            some: {
              title: publishedTitle,
            },
          },
        },
        select: {
          name: true,
          _count: {
            select: {
              titles: {
                where: { title: publishedTitle },
              },
            },
          },
        },
        orderBy: { name: "asc" },
      }),
      this.prisma.studio.findMany({
        where: {
          titles: {
            some: {
              title: publishedTitle,
            },
          },
        },
        select: {
          name: true,
          _count: {
            select: {
              titles: {
                where: { title: publishedTitle },
              },
            },
          },
        },
        orderBy: { name: "asc" },
      }),
      this.prisma.title.groupBy({
        by: ["year"],
        where: publishedTitle,
        _count: { _all: true },
        orderBy: { year: "desc" },
      }),
      this.prisma.title.groupBy({
        by: ["season"],
        where: { ...publishedTitle, season: { not: null } },
        _count: { _all: true },
      }),
      this.prisma.title.groupBy({
        by: ["format"],
        where: publishedTitle,
        _count: { _all: true },
      }),
      this.prisma.title.groupBy({
        by: ["airingStatus"],
        where: publishedTitle,
        _count: { _all: true },
      }),
      this.prisma.title.groupBy({
        by: ["ageRating"],
        where: publishedTitle,
        _count: { _all: true },
      }),
      this.prisma.title.groupBy({
        by: ["source"],
        where: publishedTitle,
        _count: { _all: true },
      }),
    ]);

    return {
      genres: genres.map(({ name, _count }) => ({
        name,
        count: _count.titles,
      })),
      tags: tags.map(({ name, _count }) => ({
        name,
        count: _count.titles,
      })),
      studios: studios.map(({ name, _count }) => ({
        name,
        count: _count.titles,
      })),
      years: years.map(({ year, _count }) => ({
        year,
        count: _count._all,
      })),
      seasons: seasons
        .filter((row): row is typeof row & { season: Season } => row.season !== null)
        .map(({ season, _count }) => ({
          season,
          count: _count._all,
        }))
        .sort(
          (a, b) => SEASON_ORDER.indexOf(a.season) - SEASON_ORDER.indexOf(b.season),
        ),
      formats: formats
        .map(({ format, _count }) => ({
          format,
          count: _count._all,
        }))
        .sort(
          (a, b) => FORMAT_ORDER.indexOf(a.format) - FORMAT_ORDER.indexOf(b.format),
        ),
      airingStatuses: airingStatuses
        .map(({ airingStatus, _count }) => ({
          airingStatus,
          count: _count._all,
        }))
        .sort(
          (a, b) =>
            AIRING_STATUS_ORDER.indexOf(a.airingStatus) -
            AIRING_STATUS_ORDER.indexOf(b.airingStatus),
        ),
      ageRatings: ageRatings
        .map(({ ageRating, _count }) => ({
          ageRating,
          count: _count._all,
        }))
        .sort(
          (a, b) =>
            AGE_RATING_ORDER.indexOf(a.ageRating) -
            AGE_RATING_ORDER.indexOf(b.ageRating),
        ),
      sources: sources
        .map(({ source, _count }) => ({
          source,
          count: _count._all,
        }))
        .sort(
          (a, b) => SOURCE_ORDER.indexOf(a.source) - SOURCE_ORDER.indexOf(b.source),
        ),
    };
  }

  private buildWhere(query: CatalogQueryDto): Prisma.TitleWhereInput {
    const where: Prisma.TitleWhereInput = {
      publishStatus: PublishStatus.PUBLISHED,
    };

    if (query.kind) {
      where.kind = query.kind;
    }

    if (query.exhibitStatus) {
      where.exhibitStatus = query.exhibitStatus;
    }

    if (query.season) {
      where.season = query.season;
    }

    if (query.year !== undefined) {
      where.year = query.year;
    }

    if (query.format) {
      where.format = query.format;
    }

    if (query.airingStatus) {
      where.airingStatus = query.airingStatus;
    }

    if (query.source) {
      where.source = query.source;
    }

    if (query.ageRating) {
      where.ageRating = query.ageRating;
    }

    const genres = this.parseList(query.genre);
    if (genres.length > 0) {
      where.genres = {
        some: {
          genre: {
            name: {
              in: genres,
              mode: "insensitive",
            },
          },
        },
      };
    }

    const tags = this.parseList(query.tag);
    if (tags.length > 0) {
      where.tags = {
        some: {
          tag: {
            name: {
              in: tags,
              mode: "insensitive",
            },
          },
        },
      };
    }

    const studios = this.parseList(query.studio);
    if (studios.length > 0) {
      where.studios = {
        some: {
          studio: {
            name: {
              in: studios,
              mode: "insensitive",
            },
          },
        },
      };
    }

    const search = query.search?.trim();
    if (search) {
      where.OR = [
        { title: { contains: search, mode: "insensitive" } },
        { original: { contains: search, mode: "insensitive" } },
        { romaji: { contains: search, mode: "insensitive" } },
        {
          tags: {
            some: {
              tag: {
                name: { contains: search, mode: "insensitive" },
              },
            },
          },
        },
        {
          genres: {
            some: {
              genre: {
                name: { contains: search, mode: "insensitive" },
              },
            },
          },
        },
        {
          studios: {
            some: {
              studio: {
                name: { contains: search, mode: "insensitive" },
              },
            },
          },
        },
      ];
    }

    return where;
  }

  private buildOrderBy(
    sort: CatalogSort | undefined,
  ): Prisma.TitleOrderByWithRelationInput[] {
    switch (sort) {
      case "title":
        return [{ title: "asc" }];
      case "year":
        return [{ year: "desc" }, { title: "asc" }];
      case "episodes":
        return [{ episodesCount: "desc" }, { title: "asc" }];
      case "updated":
        return [{ catalogUpdatedAt: "desc" }, { title: "asc" }];
      default:
        return [{ title: "asc" }];
    }
  }

  private parseList(value: string | undefined): string[] {

    if (!value) return [];
    return [
      ...new Set(
        value
          .split(",")
          .map((item) => item.trim())
          .filter(Boolean),
      ),
    ];
  }
}
