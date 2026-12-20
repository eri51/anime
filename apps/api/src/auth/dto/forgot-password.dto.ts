import { ApiProperty } from "@nestjs/swagger";
import { Transform } from "class-transformer";
import { IsEmail, IsString, MaxLength } from "class-validator";

export class ForgotPasswordDto {
  @ApiProperty({ example: "reader@example.com" })
  @Transform(({ value }) =>
    typeof value === "string" ? value.trim().toLowerCase() : value,
  )
  @IsString({ message: "Укажите корректный email" })
  @IsEmail({}, { message: "Укажите корректный email" })
  @MaxLength(254, { message: "Email слишком длинный" })
  email!: string;
}
