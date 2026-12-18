import {
  Injectable,
  Logger,
  ServiceUnavailableException,
} from "@nestjs/common";

import { PrismaService } from "../prisma/prisma.service.js";
import { HealthResponseDto } from "./health.dto.js";

@Injectable()
export class HealthService {
  private readonly logger = new Logger(HealthService.name);

  constructor(private readonly prisma: PrismaService) {}

  async check(): Promise<HealthResponseDto> {
    const startedAt = Date.now();

    try {
      await this.prisma.$queryRaw`SELECT 1`;

      return {
        status: "ok",
        service: "kadroteka-api",
        database: {
          status: "up",
          latencyMs: Date.now() - startedAt,
        },
        timestamp: new Date().toISOString(),
      };
    } catch (error) {
      this.logger.error(
        "Database health check failed",
        error instanceof Error ? error.stack : undefined,
      );

      throw new ServiceUnavailableException({
        status: "error",
        service: "kadroteka-api",
        database: { status: "down" },
        timestamp: new Date().toISOString(),
      } satisfies HealthResponseDto);
    }
  }
}
