import {
  ConflictException,
  Injectable,
  NotFoundException,
} from "@nestjs/common";

import { Prisma } from "../generated/prisma/client.js";
import { PrismaService } from "../prisma/prisma.service.js";
import {
  type AdminCharacterDto,
  type AdminCharacterInputDto,
  type AdminCharacterListDto,
  type UpdateAdminCharacterDto,
} from "./dto/admin-entities.dto.js";

@Injectable()
export class AdminCharactersService {
  constructor(private readonly prisma: PrismaService) {}

  async listCharacters(): Promise<AdminCharacterListDto> {
    const characters = await this.prisma.character.findMany({
      orderBy: [{ name: "asc" }, { slug: "asc" }],
      include: { _count: { select: { titles: true } } },
    });

    return { items: characters.map((character) => this.toDto(character)) };
  }

  async getCharacter(id: string): Promise<AdminCharacterDto> {
    const character = await this.prisma.character.findUnique({
      where: { id },
      include: { _count: { select: { titles: true } } },
    });

    if (!character) throw new NotFoundException("Персонаж не найден");

    return this.toDto(character);
  }

  async createCharacter(
    dto: AdminCharacterInputDto,
  ): Promise<AdminCharacterDto> {
    const duplicate = await this.prisma.character.findUnique({
      where: { slug: dto.slug },
      select: { id: true },
    });

    if (duplicate) {
      throw new ConflictException(
        `Персонаж со slug «${dto.slug}» уже существует`,
      );
    }

    const character = await this.prisma.character.create({
      data: {
        slug: dto.slug,
        name: dto.name,
        originalName: dto.originalName,
        bio: dto.bio ?? null,
        imageUrl: dto.imageUrl ?? null,
      },
      include: { _count: { select: { titles: true } } },
    });

    return this.toDto(character);
  }

  async updateCharacter(
    id: string,
    dto: UpdateAdminCharacterDto,
  ): Promise<AdminCharacterDto> {
    const existing = await this.prisma.character.findUnique({
      where: { id },
      select: { id: true },
    });

    if (!existing) throw new NotFoundException("Персонаж не найден");

    if (dto.slug !== undefined) {
      const duplicate = await this.prisma.character.findFirst({
        where: { slug: dto.slug, id: { not: id } },
        select: { id: true },
      });

      if (duplicate) {
        throw new ConflictException(
          `Персонаж со slug «${dto.slug}» уже существует`,
        );
      }
    }

    const data: Prisma.CharacterUpdateInput = {};
    if (dto.slug !== undefined) data.slug = dto.slug;
    if (dto.name !== undefined) data.name = dto.name;
    if (dto.originalName !== undefined) data.originalName = dto.originalName;
    if (dto.bio !== undefined) data.bio = dto.bio;
    if (dto.imageUrl !== undefined) data.imageUrl = dto.imageUrl;

    const character = await this.prisma.character.update({
      where: { id },
      data,
      include: { _count: { select: { titles: true } } },
    });

    return this.toDto(character);
  }

  async deleteCharacter(id: string): Promise<void> {
    const existing = await this.prisma.character.findUnique({
      where: { id },
      select: { id: true },
    });

    if (!existing) throw new NotFoundException("Персонаж не найден");

    await this.prisma.character.delete({ where: { id } });
  }

  private toDto(
    character: Prisma.CharacterGetPayload<{
      include: { _count: { select: { titles: true } } };
    }>,
  ): AdminCharacterDto {
    return {
      id: character.id,
      slug: character.slug,
      name: character.name,
      originalName: character.originalName,
      bio: character.bio,
      imageUrl: character.imageUrl,
      appearancesCount: character._count.titles,
      createdAt: character.createdAt.toISOString(),
      updatedAt: character.updatedAt.toISOString(),
    };
  }
}
