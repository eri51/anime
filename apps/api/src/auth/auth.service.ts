import {
  BadRequestException,
  ConflictException,
  Injectable,
  Logger,
  UnauthorizedException,
} from "@nestjs/common";
import { ConfigService } from "@nestjs/config";

import {
  AuthProvider,
  Prisma,
  UserActionType,
  UserRole,
} from "../generated/prisma/client.js";
import { UserActionsService } from "../history/user-actions.service.js";
import { MailService } from "../mail/mail.service.js";
import { PrismaService } from "../prisma/prisma.service.js";
import { ObjectStorageService } from "../storage/object-storage.service.js";
import type { UploadedImageBuffer } from "../storage/object-storage.service.js";
import { AuthRateLimitService } from "./auth-rate-limit.service.js";
import type { AuthSessionResult } from "./auth.types.js";
import {
  createPasswordResetToken,
  createSessionToken,
  hashSessionToken,
  normalizeEmail,
} from "./auth.utils.js";
import { AuthUserDto } from "./dto/auth-user.dto.js";
import { ChangePasswordDto } from "./dto/change-password.dto.js";
import { ForgotPasswordDto } from "./dto/forgot-password.dto.js";
import { LoginDto } from "./dto/login.dto.js";
import { RegisterDto } from "./dto/register.dto.js";
import { ResetPasswordDto } from "./dto/reset-password.dto.js";
import { UpdateProfileDto } from "./dto/update-profile.dto.js";
import { hashPassword, verifyPassword } from "./password.js";
import { SessionCookieService } from "./session-cookie.service.js";

const LOGIN_WINDOW_MS = 15 * 60 * 1000;
const REGISTER_WINDOW_MS = 60 * 60 * 1000;
const PASSWORD_RESET_WINDOW_MS = 60 * 60 * 1000;
const PASSWORD_RESET_TTL_MINUTES = 30;

type UserLike = {
  id: string;
  displayName: string;
  avatarUrl: string | null;
  username: string | null;
  bio: string | null;
  profilePublic: boolean;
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
    avatarUrl: user.avatarUrl,
    username: user.username,
    bio: user.bio,
    profilePublic: user.profilePublic,
    email: identity?.email ?? null,
    role: user.role,
    emailVerifiedAt: identity?.emailVerifiedAt?.toISOString() ?? null,
  };
}

@Injectable()
export class AuthService {
  private readonly logger = new Logger(AuthService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly sessionCookie: SessionCookieService,
    private readonly rateLimit: AuthRateLimitService,
    private readonly userActions: UserActionsService,
    private readonly storage: ObjectStorageService,
    private readonly config: ConfigService,
    private readonly mail: MailService,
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

    const existingUsername = await this.prisma.user.findUnique({
      where: { username: dto.username },
      select: { id: true },
    });

    if (existingUsername) {
      throw new ConflictException("Этот логин профиля уже занят");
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
            username: dto.username,
            profilePublic: true,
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

        await this.userActions.record(
          {
            userId: created.id,
            type: UserActionType.ACCOUNT_REGISTERED,
          },
          tx,
        );

        return created;
      });
    } catch (error) {
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === "P2002"
      ) {
        const target = error.meta?.target;
        const targetText = Array.isArray(target)
          ? target.join(",")
          : String(target ?? "");

        if (targetText.includes("username")) {
          throw new ConflictException("Этот логин профиля уже занят");
        }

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

    await this.prisma.$transaction(async (tx) => {
      await tx.session.create({
        data: {
          userId: identity.userId,
          tokenHash,
          expiresAt,
        },
      });

      await this.userActions.record(
        {
          userId: identity.userId,
          type: UserActionType.SIGNED_IN,
        },
        tx,
      );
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

  async updateProfile(
    userId: string,
    dto: UpdateProfileDto,
  ): Promise<AuthUserDto> {
    const current = await this.prisma.user.findUnique({
      where: { id: userId },
      select: { username: true, profilePublic: true },
    });

    if (!current) {
      throw new UnauthorizedException("Требуется авторизация");
    }

    const nextUsername =
      dto.username !== undefined ? dto.username : current.username;
    const nextProfilePublic = dto.profilePublic ?? current.profilePublic;

    if (nextProfilePublic && !nextUsername) {
      throw new BadRequestException("Укажите логин профиля");
    }

    try {
      const user = await this.prisma.user.update({
        where: { id: userId },
        data: {
          displayName: dto.displayName,
          ...(dto.username !== undefined ? { username: dto.username } : {}),
          ...(dto.bio !== undefined ? { bio: dto.bio } : {}),
          ...(dto.profilePublic !== undefined
            ? { profilePublic: dto.profilePublic }
            : {}),
        },
        include: {
          identities: {
            where: { provider: AuthProvider.LOCAL },
            take: 1,
          },
        },
      });

      return toAuthUser(user, user.identities[0] ?? null);
    } catch (error) {
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === "P2002"
      ) {
        throw new ConflictException("Этот логин профиля уже занят");
      }

      throw error;
    }
  }

  async updateAvatar(
    userId: string,
    file: UploadedImageBuffer,
  ): Promise<AuthUserDto> {
    const current = await this.prisma.user.findUnique({
      where: { id: userId },
      select: { avatarUrl: true },
    });

    if (!current) {
      throw new UnauthorizedException("Требуется авторизация");
    }

    const stored = await this.storage.uploadImage(file, "avatars");
    let updated;

    try {
      updated = await this.prisma.user.update({
        where: { id: userId },
        data: { avatarUrl: stored.url },
        include: {
          identities: {
            where: { provider: AuthProvider.LOCAL },
            take: 1,
          },
        },
      });
    } catch (error) {
      await this.storage.deleteObject(stored.key).catch(() => undefined);
      throw error;
    }

    await this.removeStoredAvatar(current.avatarUrl);
    return toAuthUser(updated, updated.identities[0] ?? null);
  }

  async removeAvatar(userId: string): Promise<AuthUserDto> {
    const current = await this.prisma.user.findUnique({
      where: { id: userId },
      select: { avatarUrl: true },
    });

    if (!current) {
      throw new UnauthorizedException("Требуется авторизация");
    }

    const updated = await this.prisma.user.update({
      where: { id: userId },
      data: { avatarUrl: null },
      include: {
        identities: {
          where: { provider: AuthProvider.LOCAL },
          take: 1,
        },
      },
    });

    await this.removeStoredAvatar(current.avatarUrl);
    return toAuthUser(updated, updated.identities[0] ?? null);
  }

  async changePassword(
    userId: string,
    token: string | null,
    dto: ChangePasswordDto,
  ): Promise<void> {
    this.rateLimit.consume(
      `password-change:user:${userId}`,
      10,
      LOGIN_WINDOW_MS,
    );

    const identity = await this.prisma.authIdentity.findFirst({
      where: { userId, provider: AuthProvider.LOCAL },
      select: { id: true, passwordHash: true },
    });

    if (!identity?.passwordHash) {
      throw new UnauthorizedException("У аккаунта нет локального пароля");
    }

    const isValid = await verifyPassword(
      identity.passwordHash,
      dto.currentPassword,
    );
    if (!isValid) {
      throw new BadRequestException("Неверный текущий пароль");
    }

    const passwordHash = await hashPassword(dto.newPassword);
    const currentTokenHash = token ? hashSessionToken(token) : null;

    await this.prisma.$transaction(async (tx) => {
      await tx.authIdentity.update({
        where: { id: identity.id },
        data: { passwordHash },
      });

      await tx.session.updateMany({
        where: {
          userId,
          revokedAt: null,
          ...(currentTokenHash
            ? { tokenHash: { not: currentTokenHash } }
            : {}),
        },
        data: { revokedAt: new Date() },
      });
    });
  }

  async requestPasswordReset(
    dto: ForgotPasswordDto,
    ip: string,
  ): Promise<void> {
    const email = normalizeEmail(dto.email);
    this.rateLimit.consume(
      `password-reset:ip:${ip}`,
      20,
      PASSWORD_RESET_WINDOW_MS,
    );
    this.rateLimit.consume(
      `password-reset:email:${email}`,
      5,
      PASSWORD_RESET_WINDOW_MS,
    );

    const identity = await this.prisma.authIdentity.findUnique({
      where: {
        provider_subject: {
          provider: AuthProvider.LOCAL,
          subject: email,
        },
      },
      select: {
        userId: true,
        email: true,
        passwordHash: true,
        user: { select: { displayName: true } },
      },
    });

    if (!identity?.passwordHash || !identity.email) return;

    const now = new Date();
    const { token, tokenHash } = createPasswordResetToken();
    const expiresAt = new Date(
      now.getTime() + PASSWORD_RESET_TTL_MINUTES * 60 * 1000,
    );

    await this.prisma.$transaction(async (tx) => {
      await tx.passwordResetToken.updateMany({
        where: { userId: identity.userId, usedAt: null },
        data: { usedAt: now },
      });
      await tx.passwordResetToken.deleteMany({
        where: { expiresAt: { lt: now } },
      });
      await tx.passwordResetToken.create({
        data: { userId: identity.userId, tokenHash, expiresAt },
      });
    });

    try {
      const resetUrl = `${this.webOrigin()}/reset-password?token=${encodeURIComponent(token)}`;
      await this.mail.sendPasswordReset({
        to: identity.email,
        displayName: identity.user.displayName,
        resetUrl,
        expiresInMinutes: PASSWORD_RESET_TTL_MINUTES,
      });
    } catch (error) {
      this.logger.error(
        `Не удалось отправить письмо для восстановления: ${
          error instanceof Error ? error.message : String(error)
        }`,
      );
      await this.prisma.passwordResetToken
        .deleteMany({ where: { tokenHash } })
        .catch(() => undefined);
    }
  }

  async resetPassword(dto: ResetPasswordDto, ip: string): Promise<void> {
    this.rateLimit.consume(
      `password-reset-confirm:ip:${ip}`,
      30,
      PASSWORD_RESET_WINDOW_MS,
    );

    const now = new Date();
    const tokenHash = hashSessionToken(dto.token);
    const resetToken = await this.prisma.passwordResetToken.findUnique({
      where: { tokenHash },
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

    const identity = resetToken?.user.identities[0];

    if (
      !resetToken ||
      resetToken.usedAt ||
      resetToken.expiresAt.getTime() <= now.getTime() ||
      !identity?.passwordHash
    ) {
      throw new BadRequestException(
        "Ссылка восстановления недействительна или истекла",
      );
    }

    const passwordHash = await hashPassword(dto.newPassword);

    await this.prisma.$transaction(async (tx) => {
      const consumed = await tx.passwordResetToken.updateMany({
        where: { id: resetToken.id, usedAt: null, expiresAt: { gt: now } },
        data: { usedAt: now },
      });

      if (consumed.count === 0) {
        throw new BadRequestException(
          "Ссылка восстановления недействительна или истекла",
        );
      }

      await tx.authIdentity.update({
        where: { id: identity.id },
        data: { passwordHash },
      });
      await tx.passwordResetToken.updateMany({
        where: { userId: resetToken.userId, usedAt: null },
        data: { usedAt: now },
      });
      await tx.session.updateMany({
        where: { userId: resetToken.userId, revokedAt: null },
        data: { revokedAt: now },
      });
    });
  }

  async logout(token: string | null): Promise<void> {
    if (!token) return;

    const tokenHash = hashSessionToken(token);
    const session = await this.prisma.session.findUnique({
      where: { tokenHash },
      select: { userId: true },
    });

    if (!session) return;

    await this.prisma.$transaction(async (tx) => {
      const revoked = await tx.session.updateMany({
        where: {
          tokenHash,
          revokedAt: null,
        },
        data: { revokedAt: new Date() },
      });

      if (revoked.count > 0) {
        await this.userActions.record(
          {
            userId: session.userId,
            type: UserActionType.SIGNED_OUT,
          },
          tx,
        );
      }
    });
  }

  private async removeStoredAvatar(url: string | null): Promise<void> {
    if (!url) return;

    const prefix = "/api/v1/media/";
    if (!url.startsWith(prefix)) return;

    try {
      const parsed = this.storage.parseKey(url.slice(prefix.length));
      if (parsed.folder !== "avatars") return;
      await this.storage.deleteObject(parsed.key);
    } catch {
      // Старый файл мог быть удалён вручную или не принадлежать хранилищу.
    }
  }

  private webOrigin(): string {
    const configured = this.config
      .get<string>("WEB_ORIGINS")
      ?.split(",")
      .map((origin) => origin.trim())
      .filter(Boolean);

    const origin =
      configured?.[0] ??
      (this.config.get<string>("NODE_ENV") === "production"
        ? null
        : "http://localhost:3210");

    if (!origin) {
      throw new Error("WEB_ORIGINS не настроен");
    }

    return origin.replace(/\/$/, "");
  }

  private sessionExpiresAt(): Date {
    return new Date(Date.now() + this.sessionCookie.ttlMs);
  }
}
