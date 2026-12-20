import {
  Body,
  Controller,
  Delete,
  FileTypeValidator,
  Get,
  HttpCode,
  HttpStatus,
  Ip,
  MaxFileSizeValidator,
  ParseFilePipe,
  Patch,
  Post,
  Req,
  Res,
  UploadedFile,
  UseGuards,
  UseInterceptors,
} from "@nestjs/common";
import { FileInterceptor } from "@nestjs/platform-express";
import {
  ApiAcceptedResponse,
  ApiBadRequestResponse,
  ApiBody,
  ApiConflictResponse,
  ApiConsumes,
  ApiCreatedResponse,
  ApiNoContentResponse,
  ApiOkResponse,
  ApiOperation,
  ApiPayloadTooLargeResponse,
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
import { ForgotPasswordDto } from "./dto/forgot-password.dto.js";
import { LoginDto } from "./dto/login.dto.js";
import { RegisterDto } from "./dto/register.dto.js";
import { ResetPasswordDto } from "./dto/reset-password.dto.js";
import { UpdateProfileDto } from "./dto/update-profile.dto.js";
import { SessionCookieService } from "./session-cookie.service.js";
import {
  IMAGE_MIME_PATTERN,
  MAX_IMAGE_BYTES,
} from "../storage/storage.constants.js";

type UploadedImageFile = {
  buffer: Buffer;
  mimetype: string;
  size: number;
  originalname: string;
};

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

  @Post("forgot-password")
  @HttpCode(HttpStatus.ACCEPTED)
  @ApiOperation({
    summary: "Запросить сброс пароля",
    description:
      "Отправляет на email ссылку для сброса пароля, если локальный аккаунт существует. Ответ не раскрывает существование аккаунта.",
  })
  @ApiAcceptedResponse({
    description:
      "Если аккаунт с таким email существует, ссылка для восстановления отправлена",
    schema: {
      type: "object",
      required: ["message"],
      properties: {
        message: { type: "string", example: "Если аккаунт существует, мы отправили ссылку для восстановления." },
      },
    },
  })
  @ApiBadRequestResponse({ description: "Некорректный email" })
  @ApiTooManyRequestsResponse({ description: "Слишком много попыток" })
  async forgotPassword(
    @Body() dto: ForgotPasswordDto,
    @Ip() ip: string,
  ): Promise<{ message: string }> {
    await this.authService.requestPasswordReset(dto, ip);
    return {
      message:
        "Если аккаунт с таким email существует, мы отправили ссылку для восстановления.",
    };
  }

  @Post("reset-password")
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({
    summary: "Задать новый пароль",
    description:
      "Проверяет одноразовый токен из письма, меняет пароль и отзывает все сессии пользователя.",
  })
  @ApiNoContentResponse({ description: "Пароль изменён" })
  @ApiBadRequestResponse({
    description: "Ссылка недействительна или истекла / некорректный пароль",
  })
  @ApiTooManyRequestsResponse({ description: "Слишком много попыток" })
  async resetPassword(
    @Body() dto: ResetPasswordDto,
    @Ip() ip: string,
  ): Promise<void> {
    await this.authService.resetPassword(dto, ip);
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

  @Post("me/avatar")
  @HttpCode(HttpStatus.OK)
  @UseGuards(AuthGuard)
  @UseInterceptors(
    FileInterceptor("file", {
      limits: { fileSize: MAX_IMAGE_BYTES },
    }),
  )
  @ApiConsumes("multipart/form-data")
  @ApiOperation({
    summary: "Загрузить аватар",
    description:
      "Принимает JPEG, PNG, WebP, GIF или AVIF до 8 МБ, сохраняет новый аватар и удаляет предыдущий файл.",
  })
  @ApiBody({
    schema: {
      type: "object",
      required: ["file"],
      properties: {
        file: { type: "string", format: "binary" },
      },
    },
  })
  @ApiOkResponse({ type: AuthUserDto })
  @ApiBadRequestResponse({
    description: "Пустой файл или неподдерживаемый формат",
  })
  @ApiPayloadTooLargeResponse({ description: "Файл больше 8 МБ" })
  @ApiUnauthorizedResponse({ description: "Требуется авторизация" })
  uploadAvatar(
    @CurrentUser() user: AuthUserDto,
    @UploadedFile(
      new ParseFilePipe({
        validators: [
          new MaxFileSizeValidator({
            maxSize: MAX_IMAGE_BYTES,
            errorMessage: "Изображение больше 8 МБ",
          }),
          new FileTypeValidator({
            fileType: IMAGE_MIME_PATTERN,
            overrideMimeType: true,
            errorMessage: "Поддерживаются JPEG, PNG, WebP, GIF и AVIF",
          }),
        ],
      }),
    )
    file: UploadedImageFile,
  ): Promise<AuthUserDto> {
    return this.authService.updateAvatar(user.id, file);
  }

  @Delete("me/avatar")
  @UseGuards(AuthGuard)
  @ApiOperation({
    summary: "Удалить аватар",
    description: "Очищает аватар пользователя и удаляет файл из хранилища.",
  })
  @ApiOkResponse({ type: AuthUserDto })
  @ApiUnauthorizedResponse({ description: "Требуется авторизация" })
  async deleteAvatar(
    @CurrentUser() user: AuthUserDto,
  ): Promise<AuthUserDto> {
    return this.authService.removeAvatar(user.id);
  }
}
