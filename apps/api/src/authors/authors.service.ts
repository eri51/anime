import { Injectable, NotFoundException } from "@nestjs/common";

import { PublishStatus } from "../generated/prisma/client.js";
import { PrismaService } from "../prisma/prisma.service.js";
import {
  type AuthorDetailDto,
  type AuthorListDto,
  type AuthorWorkDto,
} from "./dto/author.dto.js";

function formatDateOnly(date: Date | null): string | null {
  return date ? date.toISOString().slice(0, 10) : null;
}

@Injectable()
export class AuthorsService {
  constructor(private readonly prisma: PrismaService) {}

  async listAuthors(): Promise<AuthorListDto> {
    const authors = await this.prisma.author.findMany({
      orderBy: [{ name: "asc" }, { slug: "asc" }],
      include: {
        titles: {
          where: { title: { publishStatus: PublishStatus.PUBLISHED } },
          select: { titleId: true },
        },
      },
    });

    return {
      items: authors.map((author) => ({
        id: author.id,
        slug: author.slug,
        name: author.name,
        originalName: author.originalName,
        imageUrl: author.imageUrl,
        worksCount: author.titles.length,
      })),
    };
  }

  async getAuthorBySlug(slug: string): Promise<AuthorDetailDto> {
    const author = await this.prisma.author.findUnique({
      where: { slug },
      include: {
        titles: {
          where: { title: { publishStatus: PublishStatus.PUBLISHED } },
          include: {
            title: {
              select: {
                id: true,
                slug: true,
                title: true,
                original: true,
                kind: true,
                year: true,
                coverImageUrl: true,
              },
            },
          },
        },
      },
    });

    if (!author) {
      throw new NotFoundException("Автор не найден");
    }

    const works: AuthorWorkDto[] = author.titles
      .map(({ title, role }) => ({
        titleId: title.id,
        titleSlug: title.slug,
        title: title.title,
        original: title.original,
        kind: title.kind,
        year: title.year,
        role,
        coverImageUrl: title.coverImageUrl,
      }))
      .sort(
        (a, b) =>
          a.year - b.year ||
          a.title.localeCompare(b.title, "ru", { sensitivity: "base" }),
      );

    return {
      id: author.id,
      slug: author.slug,
      name: author.name,
      originalName: author.originalName,
      imageUrl: author.imageUrl,
      bio: author.bio,
      birthDate: formatDateOnly(author.birthDate),
      deathDate: formatDateOnly(author.deathDate),
      worksCount: works.length,
      works,
    };
  }
}
