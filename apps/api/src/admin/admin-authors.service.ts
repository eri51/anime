import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from "@nestjs/common";

import { Prisma } from "../generated/prisma/client.js";
import { PrismaService } from "../prisma/prisma.service.js";
import {
  formatDateOnly,
  parseDateOnly,
} from "./admin-entity-utils.js";
import {
  type AdminAuthorDto,
  type AdminAuthorInputDto,
  type AdminAuthorListDto,
  type UpdateAdminAuthorDto,
} from "./dto/admin-entities.dto.js";

@Injectable()
export class AdminAuthorsService {
  constructor(private readonly prisma: PrismaService) {}

  async listAuthors(): Promise<AdminAuthorListDto> {
    const authors = await this.prisma.author.findMany({
      orderBy: [{ name: "asc" }, { slug: "asc" }],
      include: { _count: { select: { titles: true } } },
    });

    return { items: authors.map((author) => this.toDto(author)) };
  }

  async getAuthor(id: string): Promise<AdminAuthorDto> {
    const author = await this.prisma.author.findUnique({
      where: { id },
      include: { _count: { select: { titles: true } } },
    });

    if (!author) throw new NotFoundException("Автор не найден");

    return this.toDto(author);
  }

  async createAuthor(dto: AdminAuthorInputDto): Promise<AdminAuthorDto> {
    const duplicate = await this.prisma.author.findUnique({
      where: { slug: dto.slug },
      select: { id: true },
    });

    if (duplicate) {
      throw new ConflictException(`Автор со slug «${dto.slug}» уже существует`);
    }

    const author = await this.prisma.author.create({
      data: {
        slug: dto.slug,
        name: dto.name,
        originalName: dto.originalName,
        bio: dto.bio ?? null,
        birthDate: parseDateOnly(dto.birthDate) ?? null,
        deathDate: parseDateOnly(dto.deathDate) ?? null,
        imageUrl: dto.imageUrl ?? null,
      },
      include: { _count: { select: { titles: true } } },
    });

    return this.toDto(author);
  }

  async updateAuthor(
    id: string,
    dto: UpdateAdminAuthorDto,
  ): Promise<AdminAuthorDto> {
    const existing = await this.prisma.author.findUnique({
      where: { id },
      select: { id: true },
    });

    if (!existing) throw new NotFoundException("Автор не найден");

    if (dto.slug !== undefined) {
      const duplicate = await this.prisma.author.findFirst({
        where: { slug: dto.slug, id: { not: id } },
        select: { id: true },
      });

      if (duplicate) {
        throw new ConflictException(`Автор со slug «${dto.slug}» уже существует`);
      }
    }

    const author = await this.prisma.author.update({
      where: { id },
      data: this.buildUpdateData(dto),
      include: { _count: { select: { titles: true } } },
    });

    return this.toDto(author);
  }

  async deleteAuthor(id: string): Promise<void> {
    const existing = await this.prisma.author.findUnique({
      where: { id },
      select: { id: true },
    });

    if (!existing) throw new NotFoundException("Автор не найден");

    await this.prisma.author.delete({ where: { id } });
  }

  private buildUpdateData(
    dto: UpdateAdminAuthorDto,
  ): Prisma.AuthorUpdateInput {
    const data: Prisma.AuthorUpdateInput = {};

    if (dto.slug !== undefined) data.slug = dto.slug;
    if (dto.name !== undefined) data.name = dto.name;
    if (dto.originalName !== undefined) data.originalName = dto.originalName;
    if (dto.bio !== undefined) data.bio = dto.bio;
    if (dto.birthDate !== undefined) {
      const birthDate = parseDateOnly(dto.birthDate);
      if (birthDate === undefined) {
        throw new BadRequestException("Некорректная дата рождения");
      }
      data.birthDate = birthDate;
    }
    if (dto.deathDate !== undefined) {
      const deathDate = parseDateOnly(dto.deathDate);
      if (deathDate === undefined) {
        throw new BadRequestException("Некорректная дата смерти");
      }
      data.deathDate = deathDate;
    }
    if (dto.imageUrl !== undefined) data.imageUrl = dto.imageUrl;

    return data;
  }

  private toDto(
    author: Prisma.AuthorGetPayload<{
      include: { _count: { select: { titles: true } } };
    }>,
  ): AdminAuthorDto {
    return {
      id: author.id,
      slug: author.slug,
      name: author.name,
      originalName: author.originalName,
      bio: author.bio,
      birthDate: formatDateOnly(author.birthDate),
      deathDate: formatDateOnly(author.deathDate),
      imageUrl: author.imageUrl,
      worksCount: author._count.titles,
      createdAt: author.createdAt.toISOString(),
      updatedAt: author.updatedAt.toISOString(),
    };
  }
}
