import {
  ConflictException,
  Injectable,
  NotFoundException,
} from "@nestjs/common";

import { Prisma } from "../generated/prisma/client.js";
import { PrismaService } from "../prisma/prisma.service.js";
import {
  type AdminFranchiseDto,
  type AdminFranchiseInputDto,
  type AdminFranchiseListDto,
  type UpdateAdminFranchiseDto,
} from "./dto/admin-entities.dto.js";

@Injectable()
export class AdminFranchisesService {
  constructor(private readonly prisma: PrismaService) {}

  async listFranchises(): Promise<AdminFranchiseListDto> {
    const franchises = await this.prisma.franchise.findMany({
      orderBy: [{ title: "asc" }, { slug: "asc" }],
      include: { _count: { select: { titles: true } } },
    });

    return { items: franchises.map((franchise) => this.toDto(franchise)) };
  }

  async getFranchise(id: string): Promise<AdminFranchiseDto> {
    const franchise = await this.prisma.franchise.findUnique({
      where: { id },
      include: { _count: { select: { titles: true } } },
    });

    if (!franchise) throw new NotFoundException("Франшиза не найдена");

    return this.toDto(franchise);
  }

  async createFranchise(
    dto: AdminFranchiseInputDto,
  ): Promise<AdminFranchiseDto> {
    const duplicate = await this.prisma.franchise.findUnique({
      where: { slug: dto.slug },
      select: { id: true },
    });

    if (duplicate) {
      throw new ConflictException(
        `Франшиза со slug «${dto.slug}» уже существует`,
      );
    }

    const franchise = await this.prisma.franchise.create({
      data: {
        slug: dto.slug,
        title: dto.title,
        original: dto.original,
        description: dto.description ?? null,
        coverImageUrl: dto.coverImageUrl ?? null,
      },
      include: { _count: { select: { titles: true } } },
    });

    return this.toDto(franchise);
  }

  async updateFranchise(
    id: string,
    dto: UpdateAdminFranchiseDto,
  ): Promise<AdminFranchiseDto> {
    const existing = await this.prisma.franchise.findUnique({
      where: { id },
      select: { id: true },
    });

    if (!existing) throw new NotFoundException("Франшиза не найдена");

    if (dto.slug !== undefined) {
      const duplicate = await this.prisma.franchise.findFirst({
        where: { slug: dto.slug, id: { not: id } },
        select: { id: true },
      });

      if (duplicate) {
        throw new ConflictException(
          `Франшиза со slug «${dto.slug}» уже существует`,
        );
      }
    }

    const data: Prisma.FranchiseUpdateInput = {};
    if (dto.slug !== undefined) data.slug = dto.slug;
    if (dto.title !== undefined) data.title = dto.title;
    if (dto.original !== undefined) data.original = dto.original;
    if (dto.description !== undefined) data.description = dto.description;
    if (dto.coverImageUrl !== undefined) {
      data.coverImageUrl = dto.coverImageUrl;
    }

    const franchise = await this.prisma.franchise.update({
      where: { id },
      data,
      include: { _count: { select: { titles: true } } },
    });

    return this.toDto(franchise);
  }

  async deleteFranchise(id: string): Promise<void> {
    const existing = await this.prisma.franchise.findUnique({
      where: { id },
      select: { id: true },
    });

    if (!existing) throw new NotFoundException("Франшиза не найдена");

    await this.prisma.franchise.delete({ where: { id } });
  }

  private toDto(
    franchise: Prisma.FranchiseGetPayload<{
      include: { _count: { select: { titles: true } } };
    }>,
  ): AdminFranchiseDto {
    return {
      id: franchise.id,
      slug: franchise.slug,
      title: franchise.title,
      original: franchise.original,
      description: franchise.description,
      coverImageUrl: franchise.coverImageUrl,
      partsCount: franchise._count.titles,
      createdAt: franchise.createdAt.toISOString(),
      updatedAt: franchise.updatedAt.toISOString(),
    };
  }
}
