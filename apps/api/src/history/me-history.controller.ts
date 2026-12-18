import { Controller, Get, UseGuards } from "@nestjs/common";
import {
  ApiOkResponse,
  ApiOperation,
  ApiTags,
  ApiUnauthorizedResponse,
} from "@nestjs/swagger";

import { AuthGuard } from "../auth/auth.guard.js";
import { CurrentUser } from "../auth/current-user.decorator.js";
import { AuthUserDto } from "../auth/dto/auth-user.dto.js";
import { UserHistoryResponseDto } from "./dto/user-action.dto.js";
import { UserActionsService } from "./user-actions.service.js";

@ApiTags("history")
@ApiUnauthorizedResponse({ description: "Требуется авторизация" })
@Controller({ path: "me/history", version: "1" })
@UseGuards(AuthGuard)
export class MeHistoryController {
  constructor(private readonly userActions: UserActionsService) {}

  @Get()
  @ApiOperation({
    summary: "История действий пользователя",
    description:
      "Все действия с коллекцией, оценками и аккаунтом, новые сверху.",
  })
  @ApiOkResponse({ type: UserHistoryResponseDto })
  list(@CurrentUser() user: AuthUserDto): Promise<UserHistoryResponseDto> {
    return this.userActions.listForUser(user.id);
  }
}
