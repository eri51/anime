import { Injectable, NotFoundException } from "@nestjs/common";

import { PrismaService } from "../prisma/prisma.service.js";
import { PublicProfileDto } from "./dto/public-profile.dto.js";

@Injectable()
export class ProfilesService {
  constructor(private readonly prisma: PrismaService) {}

  async getPublicProfile(username: string): Promise<PublicProfileDto> {
    const normalized = username.trim().toLowerCase();
    const user = await this.prisma.user.findUnique({
      where: { username: normalized },
      select: {
        username: true,
        displayName: true,
        avatarUrl: true,
        bio: true,
        profilePublic: true,
        createdAt: true,
      },
    });

    if (!user || !user.profilePublic || !user.username) {
      throw new NotFoundException("Профиль не найден");
    }

    return {
      username: user.username,
      displayName: user.displayName,
      avatarUrl: user.avatarUrl,
      bio: user.bio,
      createdAt: user.createdAt.toISOString(),
    };
  }
}
