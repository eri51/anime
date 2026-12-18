import type { Request } from "express";

import type { AuthUserDto } from "./dto/auth-user.dto.js";

export type AuthSessionResult = {
  token: string;
  expiresAt: Date;
  user: AuthUserDto;
};

export type AuthenticatedRequest = Request & {
  user?: AuthUserDto;
};
