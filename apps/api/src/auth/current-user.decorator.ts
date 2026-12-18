import {
  createParamDecorator,
  ExecutionContext,
  UnauthorizedException,
} from "@nestjs/common";

import type { AuthenticatedRequest } from "./auth.types.js";
import type { AuthUserDto } from "./dto/auth-user.dto.js";

export const CurrentUser = createParamDecorator(
  (_data: unknown, context: ExecutionContext): AuthUserDto => {
    const request = context.switchToHttp().getRequest<AuthenticatedRequest>();

    if (!request.user) {
      throw new UnauthorizedException("Требуется авторизация");
    }

    return request.user;
  },
);
