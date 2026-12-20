import { Injectable, NotFoundException } from "@nestjs/common";

import { PublishStatus } from "../generated/prisma/client.js";
import { PrismaService } from "../prisma/prisma.service.js";
import {
  type CharacterAppearanceDto,
  type CharacterDetailDto,
  type CharacterListDto,
} from "./dto/character.dto.js";

@Injectable()
export class CharactersService {
  constructor(private readonly prisma: PrismaService) {}

  async listCharacters(): Promise<CharacterListDto> {
    const characters = await this.prisma.character.findMany({
      orderBy: [{ name: "asc" }, { slug: "asc" }],
      include: {
        titles: {
          where: { title: { publishStatus: PublishStatus.PUBLISHED } },
          select: { titleId: true },
        },
      },
    });

    return {
      items: characters.map((character) => ({
        id: character.id,
        slug: character.slug,
        name: character.name,
        originalName: character.originalName,
        imageUrl: character.imageUrl,
        appearancesCount: character.titles.length,
      })),
    };
  }

  async getCharacterBySlug(slug: string): Promise<CharacterDetailDto> {
    const character = await this.prisma.character.findUnique({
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

    if (!character) {
      throw new NotFoundException("Персонаж не найден");
    }

    const appearances: CharacterAppearanceDto[] = character.titles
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
      id: character.id,
      slug: character.slug,
      name: character.name,
      originalName: character.originalName,
      imageUrl: character.imageUrl,
      bio: character.bio,
      appearancesCount: appearances.length,
      appearances,
    };
  }
}
