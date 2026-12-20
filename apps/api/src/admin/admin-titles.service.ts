import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from "@nestjs/common";

import {
  AgeRating,
  AiringStatus,
  ExhibitStatus,
  MediaKind,
  Prisma,
  PublishStatus,
  SourceType,
} from "../generated/prisma/client.js";
import { toTitleDetail } from "../catalog/catalog.mapper.js";
import { titleDetailInclude } from "../catalog/catalog.queries.js";
import {
  buildReaderRating,
  getReaderRatingContext,
  type ReaderRatingContext,
} from "../catalog/reader-rating.js";
import { PrismaService } from "../prisma/prisma.service.js";
import {
  AdminTitleAuthorInputDto,
  AdminTitleCharacterInputDto,
  AdminTitleFranchiseInputDto,
  CreateAdminTitleDto,
} from "./dto/admin-title-input.dto.js";
import {
  AdminTitleDto,
  AdminTitleListItemDto,
  AdminTitleListResponseDto,
} from "./dto/admin-title.dto.js";
import { AdminTitlesQueryDto } from "./dto/admin-titles-query.dto.js";
import { UpdateAdminTitleDto } from "./dto/update-admin-title.dto.js";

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
  episodesCount: true,
  catalogUpdatedAt: true,
  updatedAt: true,
  ratings: { select: { overall: true } },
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

    const [total, titles, ratingContext] = await Promise.all([
      this.prisma.title.count({ where }),
      this.prisma.title.findMany({
        where,
        orderBy: [{ updatedAt: "desc" }],
        skip,
        take: pageSize,
        select: adminTitleListSelect,
      }),
      getReaderRatingContext(this.prisma),
    ]);

    return {
      items: titles.map((title) => this.toListItem(title, ratingContext)),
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

    const ratingContext = await getReaderRatingContext(this.prisma);
    return this.toAdminTitle(title, ratingContext);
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

      const title = await tx.title.create({
        data: this.buildCreateData(dto),
        select: { id: true },
      });

      await this.replaceGenres(tx, title.id, dto.genres);
      await this.replaceTags(tx, title.id, dto.tags);
      await this.replaceStudios(tx, title.id, dto.studios);
      await this.replaceCharacters(tx, title.id, dto.characters ?? []);
      await this.replaceAuthors(tx, title.id, dto.authors ?? []);
      await this.replaceFranchises(tx, title.id, dto.franchises ?? []);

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
      if (dto.authors !== undefined) {
        await this.replaceAuthors(tx, id, dto.authors);
      }
      if (dto.franchises !== undefined) {
        await this.replaceFranchises(tx, id, dto.franchises);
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
    ratingContext: ReaderRatingContext,
  ): AdminTitleDto {
    return {
      ...toTitleDetail(title, ratingContext),
      publishStatus: title.publishStatus,
      createdAt: title.createdAt.toISOString(),
      updatedAt: title.updatedAt.toISOString(),
    };
  }

  private toListItem(
    title: Prisma.TitleGetPayload<{ select: typeof adminTitleListSelect }>,
    ratingContext: ReaderRatingContext,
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
      episodesCount: title.episodesCount,
      catalogUpdatedAt: formatDateOnly(title.catalogUpdatedAt),
      updatedAt: title.updatedAt.toISOString(),
      readerRating: buildReaderRating(title.ratings, ratingContext),
    };
  }

  private buildCreateData(
    dto: CreateAdminTitleDto,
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
      episodesCount: dto.episodesCount,
      releasedEpisodesCount: dto.releasedEpisodesCount ?? null,
      airingStatus: dto.airingStatus ?? AiringStatus.RELEASED,
      ageRating: dto.ageRating ?? AgeRating.PG13,
      source: dto.source ?? SourceType.ORIGINAL,
      logline: dto.logline,
      publishStatus: dto.publishStatus ?? PublishStatus.DRAFT,
      exhibitStatus: dto.exhibitStatus ?? ExhibitStatus.IN_PROGRESS,
      coverImageUrl: dto.coverImageUrl ?? null,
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
    if (dto.episodesCount !== undefined) {
      data.episodesCount = dto.episodesCount;
    }
    if (dto.releasedEpisodesCount !== undefined) {
      data.releasedEpisodesCount = dto.releasedEpisodesCount;
    }
    if (dto.airingStatus !== undefined) data.airingStatus = dto.airingStatus;
    if (dto.ageRating !== undefined) data.ageRating = dto.ageRating;
    if (dto.source !== undefined) data.source = dto.source;
    if (dto.logline !== undefined) data.logline = dto.logline;
    if (dto.publishStatus !== undefined) {
      data.publishStatus = dto.publishStatus;
    }
    if (dto.exhibitStatus !== undefined) {
      data.exhibitStatus = dto.exhibitStatus;
    }
    if (dto.coverImageUrl !== undefined) {
      data.coverImageUrl = dto.coverImageUrl;
    }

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

    for (const [position, character] of characters.entries()) {
      const globalCharacter = await tx.character.upsert({
        where: { slug: character.slug },
        create: {
          slug: character.slug,
          name: character.name,
          originalName: character.originalName,
          bio: character.note,
          imageUrl: character.imageUrl ?? null,
        },
        update: {
          name: character.name,
          originalName: character.originalName,
          imageUrl: character.imageUrl ?? null,
        },
      });

      await tx.titleCharacter.create({
        data: {
          titleId,
          characterId: globalCharacter.id,
          role: character.role,
          spec: character.spec,
          accent: character.accent,
          quote: character.quote,
          note: character.note,
          position,
        },
      });
    }
  }

  private async replaceAuthors(
    tx: Prisma.TransactionClient,
    titleId: string,
    authors: AdminTitleAuthorInputDto[],
  ): Promise<void> {
    const seen = new Set<string>();

    for (const author of authors) {
      const key = `${author.slug}:${author.role}`;
      if (seen.has(key)) {
        throw new BadRequestException(
          `Автор «${author.slug}» с ролью ${author.role} указан повторно`,
        );
      }
      seen.add(key);
    }

    await tx.titleAuthor.deleteMany({ where: { titleId } });

    for (const [position, link] of authors.entries()) {
      const author = await tx.author.findUnique({
        where: { slug: link.slug },
        select: { id: true },
      });

      if (!author) {
        throw new BadRequestException(`Автор «${link.slug}» не найден`);
      }

      await tx.titleAuthor.create({
        data: {
          titleId,
          authorId: author.id,
          role: link.role,
          position,
        },
      });
    }
  }

  private async replaceFranchises(
    tx: Prisma.TransactionClient,
    titleId: string,
    franchises: AdminTitleFranchiseInputDto[],
  ): Promise<void> {
    const seen = new Set<string>();

    for (const franchise of franchises) {
      if (seen.has(franchise.slug)) {
        throw new BadRequestException(
          `Франшиза «${franchise.slug}» указана повторно`,
        );
      }
      seen.add(franchise.slug);
    }

    const existing = await tx.titleFranchise.findMany({
      where: { titleId },
      select: { franchiseId: true, position: true },
    });
    const existingPositions = new Map(
      existing.map((link) => [link.franchiseId, link.position]),
    );

    await tx.titleFranchise.deleteMany({ where: { titleId } });

    for (const link of franchises) {
      const franchise = await tx.franchise.findUnique({
        where: { slug: link.slug },
        select: { id: true },
      });

      if (!franchise) {
        throw new BadRequestException(
          `Франшиза «${link.slug}» не найдена`,
        );
      }

      let position = link.position ?? existingPositions.get(franchise.id);

      if (position === undefined) {
        const last = await tx.titleFranchise.aggregate({
          where: { franchiseId: franchise.id },
          _max: { position: true },
        });
        position = (last._max.position ?? -1) + 1;
      } else {
        const occupied = await tx.titleFranchise.findFirst({
          where: {
            franchiseId: franchise.id,
            position,
            titleId: { not: titleId },
          },
          select: { titleId: true },
        });

        if (occupied) {
          throw new BadRequestException(
            `Позиция ${position} во франшизе «${link.slug}» уже занята`,
          );
        }
      }

      await tx.titleFranchise.create({
        data: {
          titleId,
          franchiseId: franchise.id,
          position,
          partLabel: link.partLabel?.trim() || null,
        },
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
}
