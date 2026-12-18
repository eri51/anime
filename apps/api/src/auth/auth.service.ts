import {
  ConflictException,
  Injectable,
  UnauthorizedException,
} from "@nestjs/common";

import {
  AuthProvider,
  Prisma,
  UserRole,
} from "../generated/prisma/client.js";
import { PrismaService } from "../prisma/prisma.service.js";
import { AuthRateLimitService } from "./auth-rate-limit.service.js";
import type { AuthSessionResult } from "./auth.types.js";
import {
  createSessionToken,
  hashSessionToken,
  normalizeEmail,
} from "./auth.utils.js";
import { AuthUserDto } from "./dto/auth-user.dto.js";
import { LoginDto } from "./dto/login.dto.js";
import { RegisterDto } from "./dto/register.dto.js";
import { hashPassword, verifyPassword } from "./password.js";
import { SessionCookieService } from "./session-cookie.service.js";

const LOGIN_WINDOW_MS = 15 * 60 * 1000;
const REGISTER_WINDOW_MS = 60 * 60 * 1000;

type UserLike = {
  id: string;
  displayName: string;
  role: UserRole;
};

type IdentityLike = {
  email: string | null;
  emailVerifiedAt: Date | null;
} | null;

function toAuthUser(user: UserLike, identity: IdentityLike): AuthUserDto {
  return {
    id: user.id,
    displayName: user.displayName,
    email: identity?.email ?? null,
    role: user.role,
    emailVerifiedAt: identity?.emailVerifiedAt?.toISOString() ?? null,
  };
}

@Injectable()
export class AuthService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly sessionCookie: SessionCookieService,
    private readonly rateLimit: AuthRateLimitService,
  ) {}

  async register(dto: RegisterDto, ip: string): Promise<AuthSessionResult> {
    const email = normalizeEmail(dto.email);
    this.rateLimit.consume(`register:ip:${ip}`, 20, REGISTER_WINDOW_MS);
    this.rateLimit.consume(`register:email:${email}`, 5, REGISTER_WINDOW_MS);

    const existing = await this.prisma.authIdentity.findUnique({
      where: {
        provider_subject: {
          provider: AuthProvider.LOCAL,
          subject: email,
        },
      },
      select: { id: true },
    });

    if (existing) {
      throw new ConflictException("Пользователь с таким email уже существует");
    }

    const passwordHash = await hashPassword(dto.password);
    const { token, tokenHash } = createSessionToken();
    const expiresAt = this.sessionExpiresAt();

    let user: UserLike;

    try {
      user = await this.prisma.$transaction(async (tx) => {
        const created = await tx.user.create({
          data: {
            displayName: dto.displayName,
            role: UserRole.USER,
            identities: {
              create: {
                provider: AuthProvider.LOCAL,
                subject: email,
                email,
                passwordHash,
              },
            },
          },
        });

        await tx.session.create({
          data: {
            userId: created.id,
            tokenHash,
            expiresAt,
          },
        });

        return created;
      });
    } catch (error) {
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === "P2002"
      ) {
        throw new ConflictException(
          "Пользователь с таким email уже существует",
        );
      }

      throw error;
    }

    return {
      token,
      expiresAt,
      user: toAuthUser(user, { email, emailVerifiedAt: null }),
    };
  }

  async login(dto: LoginDto, ip: string): Promise<AuthSessionResult> {
    const email = normalizeEmail(dto.email);
    this.rateLimit.consume(`login:ip:${ip}`, 30, LOGIN_WINDOW_MS);
    this.rateLimit.consume(`login:email:${email}`, 10, LOGIN_WINDOW_MS);

    const identity = await this.prisma.authIdentity.findUnique({
      where: {
        provider_subject: {
          provider: AuthProvider.LOCAL,
          subject: email,
        },
      },
      include: { user: true },
    });

    if (!identity?.passwordHash) {
      throw new UnauthorizedException("Неверный email или пароль");
    }

    const isValid = await verifyPassword(identity.passwordHash, dto.password);
    if (!isValid) {
      throw new UnauthorizedException("Неверный email или пароль");
    }

    const { token, tokenHash } = createSessionToken();
    const expiresAt = this.sessionExpiresAt();

    await this.prisma.session.create({
      data: {
        userId: identity.userId,
        tokenHash,
        expiresAt,
      },
    });

    return {
      token,
      expiresAt,
      user: toAuthUser(identity.user, identity),
    };
  }

  async authenticate(token: string): Promise<AuthUserDto | null> {
    const session = await this.prisma.session.findUnique({
      where: { tokenHash: hashSessionToken(token) },
      include: {
        user: {
          include: {
            identities: {
              where: { provider: AuthProvider.LOCAL },
              take: 1,
            },
          },
        },
      },
    });

    if (
      !session ||
      session.revokedAt ||
      session.expiresAt.getTime() <= Date.now()
    ) {
      return null;
    }

    return toAuthUser(session.user, session.user.identities[0] ?? null);
  }

  async logout(token: string | null): Promise<void> {
    if (!token) return;

    await this.prisma.session.updateMany({
      where: {
        tokenHash: hashSessionToken(token),
        revokedAt: null,
      },
      data: { revokedAt: new Date() },
    });
  }

  private sessionExpiresAt(): Date {
    return new Date(Date.now() + this.sessionCookie.ttlMs);
  }
}
