import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Injectable,
} from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import type { Request } from "express";

const SAFE_METHODS = new Set(["GET", "HEAD", "OPTIONS"]);

function normalizeOrigin(value: string): string {
  return value.trim().replace(/\/+$/, "");
}

@Injectable()
export class CsrfOriginGuard implements CanActivate {
  private readonly allowedOrigins: ReadonlySet<string>;

  constructor(config: ConfigService) {
    const port = config.get<string>("PORT") ?? "4000";
    const configured = config.get<string>("WEB_ORIGINS") ??
      "http://localhost:3210,http://127.0.0.1:3210";
    const apiOrigin =
      config.get<string>("API_ORIGIN") ?? `http://localhost:${port}`;

    this.allowedOrigins = new Set(
      [...configured.split(","), apiOrigin]
        .map(normalizeOrigin)
        .filter(Boolean),
    );
  }

  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest<Request>();

    if (SAFE_METHODS.has(request.method.toUpperCase())) {
      return true;
    }

    const origin = request.headers.origin;
    if (!origin) {
      return true;
    }

    if (!this.allowedOrigins.has(normalizeOrigin(origin))) {
      throw new ForbiddenException("Запрос с недопустимого источника");
    }

    return true;
  }
}
