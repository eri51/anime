import { ApiProperty } from "@nestjs/swagger";
import { Transform } from "class-transformer";
import {
  IsEmail,
  IsString,
  MaxLength,
  MinLength,
} from "class-validator";

export class LoginDto {
  @ApiProperty({ example: "reader@example.com" })
  @Transform(({ value }) =>
    typeof value === "string" ? value.trim().toLowerCase() : value,
  )
  @IsString({ message: "Укажите корректный email" })
  @IsEmail({}, { message: "Укажите корректный email" })
  @MaxLength(254, { message: "Email слишком длинный" })
  email!: string;

  @ApiProperty({
    example: "correct horse battery staple",
    format: "password",
    maxLength: 128,
  })
  @IsString({ message: "Укажите пароль" })
  @MinLength(1, { message: "Укажите пароль" })
  @MaxLength(128, { message: "Пароль слишком длинный" })
  password!: string;
}
