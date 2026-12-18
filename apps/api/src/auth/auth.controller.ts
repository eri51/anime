import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Ip,
  Patch,
  Post,
  Req,
  Res,
  UseGuards,
} from "@nestjs/common";
import {
  ApiBadRequestResponse,
  ApiConflictResponse,
  ApiCreatedResponse,
  ApiNoContentResponse,
  ApiOkResponse,
  ApiOperation,
  ApiTags,
  ApiTooManyRequestsResponse,
  ApiUnauthorizedResponse,
} from "@nestjs/swagger";
import type { Request, Response } from "express";

import { AuthGuard } from "./auth.guard.js";
import { AuthService } from "./auth.service.js";
import { CurrentUser } from "./current-user.decorator.js";
import { AuthUserDto } from "./dto/auth-user.dto.js";
import { ChangePasswordDto } from "./dto/change-password.dto.js";
import { LoginDto } from "./dto/login.dto.js";
import { RegisterDto } from "./dto/register.dto.js";
import { UpdateProfileDto } from "./dto/update-profile.dto.js";
import { SessionCookieService } from "./session-cookie.service.js";

@ApiTags("auth")
@Controller({ path: "auth", version: "1" })
export class AuthController {
  constructor(
    private readonly authService: AuthService,
    private readonly sessionCookie: SessionCookieService,
  ) {}

  @Post("register")
  @ApiOperation({
    summary: "Регистрация",
    description:
      "Создаёт пользователя с ролью USER, открывает серверную сессию и устанавливает HttpOnly-cookie.",
  })
  @ApiCreatedResponse({ type: AuthUserDto })
  @ApiBadRequestResponse({ description: "Некорректные данные регистрации" })
  @ApiConflictResponse({ description: "Пользователь с таким email уже существует" })
  @ApiTooManyRequestsResponse({ description: "Слишком много попыток" })
  async register(
    @Body() dto: RegisterDto,
    @Ip() ip: string,
    @Res({ passthrough: true }) response: Response,
  ): Promise<AuthUserDto> {
    const result = await this.authService.register(dto, ip);
    this.sessionCookie.set(response, result.token);
    return result.user;
  }

  @Post("login")
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: "Вход",
    description: "Проверяет email и пароль и открывает новую серверную сессию.",
  })
  @ApiOkResponse({ type: AuthUserDto })
  @ApiBadRequestResponse({ description: "Некорректные данные входа" })
  @ApiUnauthorizedResponse({ description: "Неверный email или пароль" })
  @ApiTooManyRequestsResponse({ description: "Слишком много попыток" })
  async login(
    @Body() dto: LoginDto,
    @Ip() ip: string,
    @Res({ passthrough: true }) response: Response,
  ): Promise<AuthUserDto> {
    const result = await this.authService.login(dto, ip);
    this.sessionCookie.set(response, result.token);
    return result.user;
  }

  @Post("logout")
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({
    summary: "Выход",
    description: "Отзывает текущую сессию и очищает cookie.",
  })
  @ApiNoContentResponse({ description: "Сессия завершена" })
  async logout(
    @Req() request: Request,
    @Res({ passthrough: true }) response: Response,
  ): Promise<void> {
    const token = this.sessionCookie.read(request);
    await this.authService.logout(token);
    this.sessionCookie.clear(response);
  }

  @Get("me")
  @UseGuards(AuthGuard)
  @ApiOperation({ summary: "Текущий пользователь" })
  @ApiOkResponse({ type: AuthUserDto })
  @ApiUnauthorizedResponse({ description: "Требуется авторизация" })
  me(@CurrentUser() user: AuthUserDto): AuthUserDto {
    return user;
  }

  @Patch("me")
  @UseGuards(AuthGuard)
  @ApiOperation({
    summary: "Обновить профиль",
    description: "Меняет отображаемое имя текущего пользователя.",
  })
  @ApiOkResponse({ type: AuthUserDto })
  @ApiBadRequestResponse({ description: "Некорректное имя" })
  @ApiUnauthorizedResponse({ description: "Требуется авторизация" })
  async updateMe(
    @CurrentUser() user: AuthUserDto,
    @Body() dto: UpdateProfileDto,
  ): Promise<AuthUserDto> {
    return this.authService.updateProfile(user.id, dto);
  }

  @Post("change-password")
  @HttpCode(HttpStatus.NO_CONTENT)
  @UseGuards(AuthGuard)
  @ApiOperation({
    summary: "Изменить пароль",
    description:
      "Проверяет текущий пароль, сохраняет новый и завершает остальные сессии пользователя.",
  })
  @ApiNoContentResponse({ description: "Пароль изменён" })
  @ApiBadRequestResponse({
    description: "Некорректный пароль или неверный текущий пароль",
  })
  @ApiUnauthorizedResponse({ description: "Требуется авторизация" })
  @ApiTooManyRequestsResponse({ description: "Слишком много попыток" })
  async changePassword(
    @CurrentUser() user: AuthUserDto,
    @Req() request: Request,
    @Body() dto: ChangePasswordDto,
  ): Promise<void> {
    const token = this.sessionCookie.read(request);
    await this.authService.changePassword(user.id, token, dto);
  }
}
