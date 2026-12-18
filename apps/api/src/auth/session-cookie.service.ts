import { Injectable } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import type { Request, Response } from "express";

const DEFAULT_COOKIE_NAME = "kadroteka_session";
const SESSION_HINT_COOKIE_NAME = "kadroteka_session_hint";
const DEFAULT_SESSION_TTL_DAYS = 30;
const MAX_SESSION_TTL_DAYS = 365;
const DAY_MS = 24 * 60 * 60 * 1000;

function parseOptionalBoolean(value: string | undefined): boolean | null {
  if (value === undefined) return null;

  const normalized = value.trim().toLowerCase();
  if (["true", "1", "yes", "on"].includes(normalized)) return true;
  if (["false", "0", "no", "off"].includes(normalized)) return false;
  return null;
}

@Injectable()
export class SessionCookieService {
  readonly name: string;
  readonly ttlMs: number;
  readonly secure: boolean;

  constructor(config: ConfigService) {
    this.name =
      config.get<string>("SESSION_COOKIE_NAME")?.trim() || DEFAULT_COOKIE_NAME;

    const configuredTtl = Number(
      config.get<string>("SESSION_TTL_DAYS") ?? DEFAULT_SESSION_TTL_DAYS,
    );
    const ttlDays =
      Number.isFinite(configuredTtl) && configuredTtl > 0
        ? Math.min(configuredTtl, MAX_SESSION_TTL_DAYS)
        : DEFAULT_SESSION_TTL_DAYS;
    this.ttlMs = ttlDays * DAY_MS;

    this.secure =
      parseOptionalBoolean(config.get<string>("COOKIE_SECURE")) ??
      config.get<string>("NODE_ENV") === "production";
  }

  read(request: Request): string | null {
    const cookieHeader = request.headers.cookie;
    if (!cookieHeader) return null;

    for (const part of cookieHeader.split(";")) {
      const separator = part.indexOf("=");
      if (separator === -1) continue;

      const name = part.slice(0, separator).trim();
      if (name !== this.name) continue;

      const rawValue = part.slice(separator + 1).trim();
      try {
        return decodeURIComponent(rawValue);
      } catch {
        return rawValue;
      }
    }

    return null;
  }

  set(response: Response, token: string): void {
    response.cookie(this.name, token, {
      ...this.cookieOptions(true),
      maxAge: this.ttlMs,
    });
    // Несекретный индикатор для клиентского меню: сам токен остаётся HttpOnly.
    response.cookie(SESSION_HINT_COOKIE_NAME, "1", {
      ...this.cookieOptions(false),
      maxAge: this.ttlMs,
    });
  }

  clear(response: Response): void {
    response.clearCookie(this.name, this.cookieOptions(true));
    response.clearCookie(SESSION_HINT_COOKIE_NAME, this.cookieOptions(false));
  }

  private cookieOptions(httpOnly: boolean) {
    return {
      httpOnly,
      secure: this.secure,
      sameSite: "lax" as const,
      path: "/",
    };
  }
}
