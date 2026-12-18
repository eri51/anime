import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from "@nestjs/common";

import {
  AgeRating,
  AiringStatus,
  CoverMotif,
  ExhibitStatus,
  MediaKind,
  Prisma,
  PublishStatus,
  SourceType,
} from "../generated/prisma/client.js";
import { toTitleDetail } from "../catalog/catalog.mapper.js";
import { titleDetailInclude } from "../catalog/catalog.queries.js";
import { PrismaService } from "../prisma/prisma.service.js";
import {
  AdminEditorialReviewInputDto,
  AdminTitleCharacterInputDto,
  CreateAdminTitleDto,
} from "./dto/admin-title-input.dto.js";
import {
  AdminTitleDto,
  AdminTitleListItemDto,
  AdminTitleListResponseDto,
} from "./dto/admin-title.dto.js";
import { AdminTitlesQueryDto } from "./dto/admin-titles-query.dto.js";
import { UpdateAdminTitleDto } from "./dto/update-admin-title.dto.js";

const PLACEHOLDER_REVIEW = {
  score: 8,
  headline: "Новая запись каталога",
  note: "Экспонат и личная заметка ещё не заполнены. Оценка и текст появятся позже.",
} as const;

const adminTitleListSelect = {
  id: true,
  slug: true,
  title: true,
  original: true,
  kind: true,
  year: true,
  format: true,
  publishStatus: true,
  exhibitStatus: true,
  onShelf: true,
  episodesCount: true,
  catalogUpdatedAt: true,
  updatedAt: true,
  editorialReview: {
    select: {
      score: true,
    },
  },
} satisfies Prisma.TitleSelect;

function formatDateOnly(date: Date): string {
  return date.toISOString().slice(0, 10);
}

@Injectable()
export class AdminTitlesService {
  constructor(private readonly prisma: PrismaService) {}

  async listTitles(
    query: AdminTitlesQueryDto,
  ): Promise<AdminTitleListResponseDto> {
    const where: Prisma.TitleWhereInput = {};

    if (query.search?.trim()) {
      const search = query.search.trim();
      where.OR = [
        { title: { contains: search, mode: "insensitive" } },
        { original: { contains: search, mode: "insensitive" } },
        { romaji: { contains: search, mode: "insensitive" } },
        { slug: { contains: search, mode: "insensitive" } },
      ];
    }

    if (query.publishStatus) {
      where.publishStatus = query.publishStatus;
    }

    if (query.kind) {
      where.kind = query.kind;
    }

    const page = query.page ?? 1;
    const pageSize = query.pageSize ?? 24;
    const skip = (page - 1) * pageSize;

    const [total, titles] = await this.prisma.$transaction([
      this.prisma.title.count({ where }),
      this.prisma.title.findMany({
        where,
        orderBy: [{ updatedAt: "desc" }],
        skip,
        take: pageSize,
        select: adminTitleListSelect,
      }),
    ]);

    return {
      items: titles.map((title) => this.toListItem(title)),
      meta: {
        page,
        pageSize,
        total,
        totalPages: Math.ceil(total / pageSize),
      },
    };
  }

  async getTitle(id: string): Promise<AdminTitleDto> {
    const title = await this.prisma.title.findUnique({
      where: { id },
      include: titleDetailInclude,
    });

    if (!title) {
      throw new NotFoundException("Тайтл не найден");
    }

    return this.toAdminTitle(title);
  }

  async createTitle(dto: CreateAdminTitleDto): Promise<AdminTitleDto> {
    const createdId = await this.prisma.$transaction(async (tx) => {
      const duplicate = await tx.title.findUnique({
        where: { slug: dto.slug },
        select: { id: true },
      });

      if (duplicate) {
        throw new ConflictException(
          `Тайтл со slug «${dto.slug}» уже существует`,
        );
      }

      const order =
        dto.order ??
        ((await tx.title.aggregate({ _max: { order: true } }))._max.order ?? 0) +
          1;

      const title = await tx.title.create({
        data: this.buildCreateData(dto, order),
        select: { id: true },
      });

      await this.replaceGenres(tx, title.id, dto.genres);
      await this.replaceTags(tx, title.id, dto.tags);
      await this.replaceStudios(tx, title.id, dto.studios);
      await this.replaceCharacters(tx, title.id, dto.characters ?? []);

      if (dto.editorialReview) {
        await tx.editorialReview.create({
          data: {
            titleId: title.id,
            ...this.buildReviewData(dto.editorialReview),
          },
        });
      } else {
        await tx.editorialReview.create({
          data: {
            titleId: title.id,
            ...PLACEHOLDER_REVIEW,
            finishedAt: this.utcToday(),
          },
        });
      }

      return title.id;
    });

    return this.getTitle(createdId);
  }

  async updateTitle(
    id: string,
    dto: UpdateAdminTitleDto,
  ): Promise<AdminTitleDto> {
    await this.prisma.$transaction(async (tx) => {
      const existing = await tx.title.findUnique({
        where: { id },
        select: { id: true },
      });

      if (!existing) {
        throw new NotFoundException("Тайтл не найден");
      }

      if (dto.slug !== undefined) {
        const duplicate = await tx.title.findFirst({
          where: {
            slug: dto.slug,
            id: { not: id },
          },
          select: { id: true },
        });

        if (duplicate) {
          throw new ConflictException(
            `Тайтл со slug «${dto.slug}» уже существует`,
          );
        }
      }

      await tx.title.update({
        where: { id },
        data: this.buildUpdateData(dto),
      });

      await this.replaceGenres(tx, id, dto.genres);
      await this.replaceTags(tx, id, dto.tags);
      await this.replaceStudios(tx, id, dto.studios);

      if (dto.characters !== undefined) {
        await this.replaceCharacters(tx, id, dto.characters);
      }

      if (dto.editorialReview !== undefined) {
        const review = this.buildReviewData(dto.editorialReview);

        await tx.editorialReview.upsert({
          where: { titleId: id },
          create: {
            titleId: id,
            ...review,
          },
          update: {
            score: review.score,
            headline: review.headline,
            note: review.note,
            finishedAt: review.finishedAt,
            axes: {
              deleteMany: {},
              create: review.axes.create,
            },
          },
        });
      }
    });

    return this.getTitle(id);
  }

  async deleteTitle(id: string): Promise<void> {
    const title = await this.prisma.title.findUnique({
      where: { id },
      select: {
        id: true,
        _count: {
          select: {
            libraryEntries: true,
            ratings: true,
          },
        },
      },
    });

    if (!title) {
      throw new NotFoundException("Тайтл не найден");
    }

    if (title._count.libraryEntries > 0 || title._count.ratings > 0) {
      throw new ConflictException(
        "Нельзя удалить тайтл: он есть в коллекциях или оценках пользователей",
      );
    }

    await this.prisma.title.delete({ where: { id } });
  }

  private toAdminTitle(
    title: Prisma.TitleGetPayload<{ include: typeof titleDetailInclude }>,
  ): AdminTitleDto {
    return {
      ...toTitleDetail(title),
      publishStatus: title.publishStatus,
      onShelf: title.onShelf,
      createdAt: title.createdAt.toISOString(),
      updatedAt: title.updatedAt.toISOString(),
    };
  }

  private toListItem(
    title: Prisma.TitleGetPayload<{ select: typeof adminTitleListSelect }>,
  ): AdminTitleListItemDto {
    return {
      id: title.id,
      slug: title.slug,
      title: title.title,
      original: title.original,
      kind: title.kind,
      year: title.year,
      format: title.format,
      publishStatus: title.publishStatus,
      exhibitStatus: title.exhibitStatus,
      onShelf: title.onShelf,
      episodesCount: title.episodesCount,
      catalogUpdatedAt: formatDateOnly(title.catalogUpdatedAt),
      updatedAt: title.updatedAt.toISOString(),
      reviewScore: title.editorialReview?.score ?? null,
    };
  }

  private buildCreateData(
    dto: CreateAdminTitleDto,
    order: number,
  ): Prisma.TitleCreateInput {
    return {
      slug: dto.slug,
      kind: dto.kind ?? MediaKind.ANIME,
      title: dto.title,
      original: dto.original,
      romaji: dto.romaji,
      year: dto.year,
      season: dto.season ?? null,
      format: dto.format,
      episodes: dto.episodes,
      episodesCount: dto.episodesCount,
      airingStatus: dto.airingStatus ?? AiringStatus.RELEASED,
      ageRating: dto.ageRating ?? AgeRating.PG13,
      source: dto.source ?? SourceType.ORIGINAL,
      popularity: dto.popularity ?? 0,
      logline: dto.logline,
      order,
      publishStatus: dto.publishStatus ?? PublishStatus.DRAFT,
      exhibitStatus: dto.exhibitStatus ?? ExhibitStatus.IN_PROGRESS,
      onShelf: dto.onShelf ?? false,
      coverImageUrl: dto.coverImageUrl ?? null,
      coverMotif: dto.coverMotif ?? CoverMotif.DEFAULT,
      catalogUpdatedAt: new Date(),
      themeBg: dto.theme.bg,
      themeInk: dto.theme.ink,
      themeAccent: dto.theme.accent,
      themeAccent2: dto.theme.accent2,
      themeSurface: dto.theme.surface,
      themeMuted: dto.theme.muted,
    };
  }

  private buildUpdateData(
    dto: UpdateAdminTitleDto,
  ): Prisma.TitleUpdateInput {
    const data: Prisma.TitleUpdateInput = {
      catalogUpdatedAt: new Date(),
    };

    if (dto.slug !== undefined) data.slug = dto.slug;
    if (dto.kind !== undefined) data.kind = dto.kind;
    if (dto.title !== undefined) data.title = dto.title;
    if (dto.original !== undefined) data.original = dto.original;
    if (dto.romaji !== undefined) data.romaji = dto.romaji;
    if (dto.year !== undefined) data.year = dto.year;
    if (dto.season !== undefined) data.season = dto.season;
    if (dto.format !== undefined) data.format = dto.format;
    if (dto.episodes !== undefined) data.episodes = dto.episodes;
    if (dto.episodesCount !== undefined) {
      data.episodesCount = dto.episodesCount;
    }
    if (dto.airingStatus !== undefined) data.airingStatus = dto.airingStatus;
    if (dto.ageRating !== undefined) data.ageRating = dto.ageRating;
    if (dto.source !== undefined) data.source = dto.source;
    if (dto.popularity !== undefined) data.popularity = dto.popularity;
    if (dto.logline !== undefined) data.logline = dto.logline;
    if (dto.order !== undefined) data.order = dto.order;
    if (dto.publishStatus !== undefined) {
      data.publishStatus = dto.publishStatus;
    }
    if (dto.exhibitStatus !== undefined) {
      data.exhibitStatus = dto.exhibitStatus;
    }
    if (dto.onShelf !== undefined) data.onShelf = dto.onShelf;
    if (dto.coverImageUrl !== undefined) {
      data.coverImageUrl = dto.coverImageUrl;
    }
    if (dto.coverMotif !== undefined) data.coverMotif = dto.coverMotif;

    if (dto.theme !== undefined) {
      data.themeBg = dto.theme.bg;
      data.themeInk = dto.theme.ink;
      data.themeAccent = dto.theme.accent;
      data.themeAccent2 = dto.theme.accent2;
      data.themeSurface = dto.theme.surface;
      data.themeMuted = dto.theme.muted;
    }

    return data;
  }

  private buildReviewData(review: AdminEditorialReviewInputDto) {
    return {
      score: review.score,
      headline: review.headline,
      note: review.note,
      finishedAt: this.parseDateOnly(
        review.finishedAt,
        "Дата редакционного вердикта",
      ),
      axes: {
        create: (review.axes ?? []).map((axis, position) => ({
          label: axis.label,
          value: axis.value,
          position,
        })),
      },
    };
  }

  private async replaceGenres(
    tx: Prisma.TransactionClient,
    titleId: string,
    names: string[] | undefined,
  ): Promise<void> {
    if (names === undefined) return;

    const clean = this.cleanNames(names, "Жанры");
    await tx.titleGenre.deleteMany({ where: { titleId } });

    for (const [position, name] of clean.entries()) {
      const genre = await tx.genre.upsert({
        where: { name },
        create: { name },
        update: {},
      });

      await tx.titleGenre.create({
        data: {
          titleId,
          genreId: genre.id,
          position,
        },
      });
    }
  }

  private async replaceTags(
    tx: Prisma.TransactionClient,
    titleId: string,
    names: string[] | undefined,
  ): Promise<void> {
    if (names === undefined) return;

    const clean = this.cleanNames(names, "Теги");
    await tx.titleTag.deleteMany({ where: { titleId } });

    for (const [position, name] of clean.entries()) {
      const tag = await tx.tag.upsert({
        where: { name },
        create: { name },
        update: {},
      });

      await tx.titleTag.create({
        data: {
          titleId,
          tagId: tag.id,
          position,
        },
      });
    }
  }

  private async replaceStudios(
    tx: Prisma.TransactionClient,
    titleId: string,
    names: string[] | undefined,
  ): Promise<void> {
    if (names === undefined) return;

    const clean = this.cleanNames(names, "Студии");
    await tx.titleStudio.deleteMany({ where: { titleId } });

    for (const [position, name] of clean.entries()) {
      const studio = await tx.studio.upsert({
        where: { name },
        create: { name },
        update: {},
      });

      await tx.titleStudio.create({
        data: {
          titleId,
          studioId: studio.id,
          position,
        },
      });
    }
  }

  private async replaceCharacters(
    tx: Prisma.TransactionClient,
    titleId: string,
    characters: AdminTitleCharacterInputDto[],
  ): Promise<void> {
    const seen = new Set<string>();

    for (const character of characters) {
      if (seen.has(character.slug)) {
        throw new BadRequestException(
          `Идентификатор персонажа «${character.slug}» повторяется`,
        );
      }
      seen.add(character.slug);
    }

    await tx.titleCharacter.deleteMany({ where: { titleId } });

    if (characters.length > 0) {
      await tx.titleCharacter.createMany({
        data: characters.map((character, position) => ({
          titleId,
          ...character,
          position,
        })),
      });
    }
  }

  private cleanNames(names: string[], label: string): string[] {
    const clean = names.map((name) => name.trim());

    if (clean.some((name) => name.length === 0)) {
      throw new BadRequestException(`${label}: названия не могут быть пустыми`);
    }

    return [...new Set(clean)];
  }

  private parseDateOnly(value: string, label: string): Date {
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

  private utcToday(): Date {
    return new Date(`${new Date().toISOString().slice(0, 10)}T00:00:00.000Z`);
  }
}
