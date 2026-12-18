import { Module } from "@nestjs/common";

import { UserActionsModule } from "../history/user-actions.module.js";
import { PrismaModule } from "../prisma/prisma.module.js";
import { AuthController } from "./auth.controller.js";
import { AuthGuard } from "./auth.guard.js";
import { AuthRateLimitService } from "./auth-rate-limit.service.js";
import { AuthService } from "./auth.service.js";
import { SessionCookieService } from "./session-cookie.service.js";

@Module({
  imports: [PrismaModule, UserActionsModule],
  controllers: [AuthController],
  providers: [
    AuthService,
    AuthGuard,
    AuthRateLimitService,
    SessionCookieService,
  ],
  exports: [AuthGuard, AuthService, SessionCookieService],
})
export class AuthModule {}
