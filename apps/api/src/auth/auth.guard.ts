import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from "@nestjs/common";

import { AuthService } from "./auth.service.js";
import type { AuthenticatedRequest } from "./auth.types.js";
import { SessionCookieService } from "./session-cookie.service.js";

@Injectable()
export class AuthGuard implements CanActivate {
  constructor(
    private readonly authService: AuthService,
    private readonly sessionCookie: SessionCookieService,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest<AuthenticatedRequest>();
    const token = this.sessionCookie.read(request);

    if (!token) {
      throw new UnauthorizedException("Требуется авторизация");
    }

    const user = await this.authService.authenticate(token);
    if (!user) {
      throw new UnauthorizedException("Сессия недействительна");
    }

    request.user = user;
    return true;
  }
}
