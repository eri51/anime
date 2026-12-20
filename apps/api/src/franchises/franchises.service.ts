import { Injectable, NotFoundException } from "@nestjs/common";

import { PublishStatus } from "../generated/prisma/client.js";
import { PrismaService } from "../prisma/prisma.service.js";
import {
  type FranchiseDetailDto,
  type FranchiseListDto,
  type FranchisePartDto,
} from "./dto/franchise.dto.js";

@Injectable()
export class FranchisesService {
  constructor(private readonly prisma: PrismaService) {}

  async listFranchises(): Promise<FranchiseListDto> {
    const franchises = await this.prisma.franchise.findMany({
      orderBy: [{ title: "asc" }, { slug: "asc" }],
      include: {
        titles: {
          where: { title: { publishStatus: PublishStatus.PUBLISHED } },
          select: { titleId: true },
        },
      },
    });

    return {
      items: franchises.map((franchise) => ({
        id: franchise.id,
        slug: franchise.slug,
        title: franchise.title,
        original: franchise.original,
        description: franchise.description,
        coverImageUrl: franchise.coverImageUrl,
        partsCount: franchise.titles.length,
      })),
    };
  }

  async getFranchiseBySlug(slug: string): Promise<FranchiseDetailDto> {
    const franchise = await this.prisma.franchise.findUnique({
      where: { slug },
      include: {
        titles: {
          orderBy: { position: "asc" },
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
                publishStatus: true,
              },
            },
          },
        },
      },
    });

    if (!franchise) {
      throw new NotFoundException("Франшиза не найдена");
    }

    const parts: FranchisePartDto[] = franchise.titles
      .filter((part) => part.title.publishStatus === PublishStatus.PUBLISHED)
      .map((part) => ({
        titleId: part.title.id,
        titleSlug: part.title.slug,
        title: part.title.title,
        original: part.title.original,
        kind: part.title.kind,
        year: part.title.year,
        partLabel: part.partLabel,
        position: part.position,
        coverImageUrl: part.title.coverImageUrl,
      }));

    return {
      id: franchise.id,
      slug: franchise.slug,
      title: franchise.title,
      original: franchise.original,
      description: franchise.description,
      coverImageUrl: franchise.coverImageUrl,
      partsCount: parts.length,
      parts,
    };
  }
}
