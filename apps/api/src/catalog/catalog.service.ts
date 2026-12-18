import { Injectable, NotFoundException } from "@nestjs/common";

import {
  Prisma,
  PublishStatus,
  Season,
  TitleFormat,
} from "../generated/prisma/client.js";
import { PrismaService } from "../prisma/prisma.service.js";
import { toTitleDetail, toTitleSummary } from "./catalog.mapper.js";
import {
  titleDetailInclude,
  titleSummaryInclude,
} from "./catalog.queries.js";
import { CatalogFacetsDto } from "./dto/catalog-facets.dto.js";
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

@Injectable()
export class CatalogService {
  constructor(private readonly prisma: PrismaService) {}

  async listTitles(query: CatalogQueryDto): Promise<TitleListResponseDto> {
    const where = this.buildWhere(query);
    const page = query.page ?? 1;
    const pageSize = query.pageSize ?? 24;
    const skip = (page - 1) * pageSize;

    const [total, titles] = await this.prisma.$transaction([
      this.prisma.title.count({ where }),
      this.prisma.title.findMany({
        where,
        orderBy: this.buildOrderBy(query.sort),
        skip,
        take: pageSize,
        include: titleSummaryInclude,
      }),
    ]);

    return {
      items: titles.map(toTitleSummary),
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

    return toTitleDetail(title);
  }

  async listFacets(): Promise<CatalogFacetsDto> {
    const publishedTitle: Prisma.TitleWhereInput = {
      publishStatus: PublishStatus.PUBLISHED,
    };

    const [genres, tags, years, seasons, formats] = await Promise.all([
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
    };
  }

  private buildWhere(query: CatalogQueryDto): Prisma.TitleWhereInput {
    const where: Prisma.TitleWhereInput = {
      publishStatus: PublishStatus.PUBLISHED,
    };

    if (query.exhibitStatus) {
      where.exhibitStatus = query.exhibitStatus;
    }

    if (query.onShelf !== undefined) {
      where.onShelf = query.onShelf;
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
      ];
    }

    return where;
  }

  private buildOrderBy(
    sort: CatalogSort | undefined,
  ): Prisma.TitleOrderByWithRelationInput[] {
    switch (sort) {
      case "rating":
        return [{ editorialReview: { score: "desc" } }, { order: "asc" }];
      case "title":
        return [{ title: "asc" }];
      case "year":
        return [{ year: "desc" }, { order: "asc" }];
      case "shelf":
      default:
        return [{ order: "asc" }, { title: "asc" }];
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
