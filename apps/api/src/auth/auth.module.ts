import { Module } from "@nestjs/common";

import { UserActionsModule } from "../history/user-actions.module.js";
import { MailModule } from "../mail/mail.module.js";
import { PrismaModule } from "../prisma/prisma.module.js";
import { StorageModule } from "../storage/storage.module.js";
import { AuthController } from "./auth.controller.js";
import { AuthGuard } from "./auth.guard.js";
import { AuthRateLimitService } from "./auth-rate-limit.service.js";
import { AuthService } from "./auth.service.js";
import { RolesGuard } from "./roles.guard.js";
import { SessionCookieService } from "./session-cookie.service.js";

@Module({
  imports: [PrismaModule, UserActionsModule, StorageModule, MailModule],
  controllers: [AuthController],
  providers: [
    AuthService,
    AuthGuard,
    AuthRateLimitService,
    RolesGuard,
    SessionCookieService,
  ],
  exports: [AuthGuard, AuthService, RolesGuard, SessionCookieService],
})
export class AuthModule {}
