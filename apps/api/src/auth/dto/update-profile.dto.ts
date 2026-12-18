import { ApiProperty } from "@nestjs/swagger";
import { Transform } from "class-transformer";
import { IsString, MaxLength, MinLength } from "class-validator";

export class UpdateProfileDto {
  @ApiProperty({ example: "Аня" })
  @Transform(({ value }) => (typeof value === "string" ? value.trim() : value))
  @IsString({ message: "Укажите имя" })
  @MinLength(2, { message: "Имя должно быть не короче 2 символов" })
  @MaxLength(60, { message: "Имя слишком длинное" })
  displayName!: string;
}
