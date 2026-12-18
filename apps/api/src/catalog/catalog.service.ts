import { Injectable, NotFoundException } from "@nestjs/common";

import {
  Prisma,
  PublishStatus,
} from "../generated/prisma/client.js";
import { PrismaService } from "../prisma/prisma.service.js";
import { toTitleDetail, toTitleSummary } from "./catalog.mapper.js";
import {
  titleDetailInclude,
  titleSummaryInclude,
} from "./catalog.queries.js";
import { CatalogQueryDto } from "./dto/catalog-query.dto.js";
import { TitleListResponseDto } from "./dto/catalog-response.dto.js";
import { TagFacetDto } from "./dto/tag-facet.dto.js";
import { TitleDetailDto } from "./dto/title.dto.js";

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
        orderBy: [{ order: "asc" }, { title: "asc" }],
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

  async listTags(): Promise<TagFacetDto[]> {
    const tags = await this.prisma.tag.findMany({
      where: {
        titles: {
          some: {
            title: {
              publishStatus: PublishStatus.PUBLISHED,
            },
          },
        },
      },
      select: {
        name: true,
        _count: {
          select: {
            titles: {
              where: {
                title: {
                  publishStatus: PublishStatus.PUBLISHED,
                },
              },
            },
          },
        },
      },
      orderBy: { name: "asc" },
    });

    return tags.map((tag) => ({
      name: tag.name,
      count: tag._count.titles,
    }));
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

    const tag = query.tag?.trim();
    if (tag) {
      where.tags = {
        some: {
          tag: {
            name: {
              equals: tag,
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
      ];
    }

    return where;
  }
}
