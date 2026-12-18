import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";
import { Transform } from "class-transformer";
import {
  IsBoolean,
  IsOptional,
  IsString,
  Matches,
  MaxLength,
  MinLength,
} from "class-validator";

import {
  USERNAME_MAX_LENGTH,
  USERNAME_MIN_LENGTH,
  USERNAME_PATTERN,
} from "./username.constants.js";

export class UpdateProfileDto {
  @ApiProperty({ example: "Аня" })
  @Transform(({ value }) => (typeof value === "string" ? value.trim() : value))
  @IsString({ message: "Укажите имя" })
  @MinLength(2, { message: "Имя должно быть не короче 2 символов" })
  @MaxLength(60, { message: "Имя слишком длинное" })
  displayName!: string;

  @ApiPropertyOptional({
    type: String,
    nullable: true,
    example: "anya",
    description:
      "Публичный логин профиля: латиница, цифры и дефис, 3–30 символов. null убирает логин.",
  })
  @Transform(({ value }) => {
    if (typeof value !== "string") return value;
    const normalized = value.trim().toLowerCase();
    return normalized.length > 0 ? normalized : null;
  })
  @IsOptional()
  @IsString({ message: "Логин должен быть строкой" })
  @MinLength(USERNAME_MIN_LENGTH, {
    message: "Логин должен быть не короче 3 символов",
  })
  @MaxLength(USERNAME_MAX_LENGTH, { message: "Логин слишком длинный" })
  @Matches(USERNAME_PATTERN, {
    message: "Логин: латиница, цифры и дефис",
  })
  username?: string | null;

  @ApiPropertyOptional({
    type: String,
    nullable: true,
    maxLength: 300,
    example: "Смотрю аниме по вечерам и собираю подборки.",
  })
  @Transform(({ value }) => {
    if (typeof value !== "string") return value;
    const normalized = value.trim();
    return normalized.length > 0 ? normalized : null;
  })
  @IsOptional()
  @IsString({ message: "Описание должно быть строкой" })
  @MaxLength(300, { message: "Описание слишком длинное" })
  bio?: string | null;

  @ApiPropertyOptional({ example: true })
  @IsOptional()
  @IsBoolean({ message: "Флаг публичности должен быть булевым" })
  profilePublic?: boolean;
}
