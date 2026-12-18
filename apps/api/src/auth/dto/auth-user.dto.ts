import { ApiProperty } from "@nestjs/swagger";

import { UserRole } from "../../generated/prisma/client.js";

export class AuthUserDto {
  @ApiProperty({ example: "cm0user00000000000000000" })
  id!: string;

  @ApiProperty({ example: "Аня" })
  displayName!: string;

  @ApiProperty({
    type: String,
    nullable: true,
    example: "/api/v1/media/avatars/6a8e2f3e-0d2a-4b4f-b7a3-8f1f5c9b3c11.png",
    description: "Публичный URL загруженного аватара",
  })
  avatarUrl!: string | null;

  @ApiProperty({
    type: String,
    nullable: true,
    example: "reader@example.com",
  })
  email!: string | null;

  @ApiProperty({ enum: UserRole, example: "USER" })
  role!: UserRole;

  @ApiProperty({
    type: String,
    nullable: true,
    format: "date-time",
    example: null,
    description: "Когда email был подтверждён; подтверждение пока не подключено",
  })
  emailVerifiedAt!: string | null;
}
