import { Injectable } from "@nestjs/common";

import { PrismaService } from "../prisma/prisma.service.js";
import {
  AdminRelationListDto,
  AdminRelationsQueryDto,
} from "./dto/admin-relations.dto.js";

@Injectable()
export class AdminRelationsService {
  constructor(private readonly prisma: PrismaService) {}

  async search(query: AdminRelationsQueryDto): Promise<AdminRelationListDto> {
    const search = query.search?.trim();
    const where = search
      ? { name: { contains: search, mode: "insensitive" as const } }
      : undefined;
    const select = { name: true } as const;
    const orderBy = { name: "asc" as const };
    const take = query.limit;

    let rows: { name: string }[];

    switch (query.type) {
      case "genres":
        rows = await this.prisma.genre.findMany({
          where,
          select,
          orderBy,
          take,
        });
        break;
      case "tags":
        rows = await this.prisma.tag.findMany({
          where,
          select,
          orderBy,
          take,
        });
        break;
      case "studios":
        rows = await this.prisma.studio.findMany({
          where,
          select,
          orderBy,
          take,
        });
        break;
    }

    return { items: rows.map((row) => row.name) };
  }
}
