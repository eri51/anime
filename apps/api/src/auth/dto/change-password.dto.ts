import { ApiProperty } from "@nestjs/swagger";
import { IsString, MaxLength, MinLength } from "class-validator";

export class ChangePasswordDto {
  @ApiProperty({
    example: "correct horse battery staple",
    format: "password",
    maxLength: 128,
  })
  @IsString({ message: "Укажите текущий пароль" })
  @MinLength(1, { message: "Укажите текущий пароль" })
  @MaxLength(128, { message: "Пароль слишком длинный" })
  currentPassword!: string;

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
