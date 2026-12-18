import { ApiProperty } from "@nestjs/swagger";
import { Transform } from "class-transformer";
import {
  IsEmail,
  IsString,
  MaxLength,
  MinLength,
} from "class-validator";

export class RegisterDto {
  @ApiProperty({ example: "reader@example.com" })
  @Transform(({ value }) =>
    typeof value === "string" ? value.trim().toLowerCase() : value,
  )
  @IsString({ message: "Укажите корректный email" })
  @IsEmail({}, { message: "Укажите корректный email" })
  @MaxLength(254, { message: "Email слишком длинный" })
  email!: string;

  @ApiProperty({ example: "Аня" })
  @Transform(({ value }) => (typeof value === "string" ? value.trim() : value))
  @IsString({ message: "Укажите имя" })
  @MinLength(2, { message: "Имя должно быть не короче 2 символов" })
  @MaxLength(60, { message: "Имя слишком длинное" })
  displayName!: string;

  @ApiProperty({
    example: "correct horse battery staple",
    format: "password",
    minLength: 8,
    maxLength: 128,
  })
  @IsString({ message: "Укажите пароль" })
  @MinLength(8, { message: "Пароль должен быть не короче 8 символов" })
  @MaxLength(128, { message: "Пароль слишком длинный" })
  password!: string;
}
