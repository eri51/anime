import { ApiProperty } from "@nestjs/swagger";
import { IsString, MaxLength, MinLength } from "class-validator";

export class ResetPasswordDto {
  @ApiProperty({ example: "reset-token-from-email" })
  @IsString({ message: "Укажите токен сброса пароля" })
  @MinLength(20, { message: "Некорректный токен сброса пароля" })
  @MaxLength(512, { message: "Некорректный токен сброса пароля" })
  token!: string;

  @ApiProperty({
    example: "new correct horse battery staple",
    format: "password",
    minLength: 8,
    maxLength: 128,
  })
  @IsString({ message: "Укажите новый пароль" })
  @MinLength(8, { message: "Пароль должен быть не короче 8 символов" })
  @MaxLength(128, { message: "Пароль слишком длинный" })
  newPassword!: string;
}
