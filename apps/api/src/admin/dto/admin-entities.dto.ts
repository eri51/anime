import { ApiProperty, ApiPropertyOptional, PartialType } from "@nestjs/swagger";
import {
  IsNotEmpty,
  IsOptional,
  IsString,
  Matches,
  MaxLength,
} from "class-validator";

const SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/u;
const DATE_ONLY = /^\d{4}-\d{2}-\d{2}$/u;

export class AdminAuthorInputDto {
  @ApiProperty({ example: "hideaki-anno" })
  @IsString()
  @MaxLength(120)
  @Matches(SLUG, {
    message: "Slug должен состоять из латиницы, цифр и дефисов",
  })
  slug!: string;

  @ApiProperty({ example: "Хидэаки Анно" })
  @IsString()
  @IsNotEmpty()
  @MaxLength(200)
  name!: string;

  @ApiProperty({ example: "Hideaki Anno" })
  @IsString()
  @IsNotEmpty()
  @MaxLength(200)
  originalName!: string;

  @ApiPropertyOptional({ type: String, nullable: true })
  @IsOptional()
  @IsString()
  @MaxLength(5000)
  bio?: string | null;

  @ApiPropertyOptional({
    type: String,
    nullable: true,
    example: "1960-05-22",
  })
  @IsOptional()
  @IsString()
  @Matches(DATE_ONLY, { message: "Дата должна быть в формате YYYY-MM-DD" })
  birthDate?: string | null;

  @ApiPropertyOptional({ type: String, nullable: true, example: "2024-03-01" })
  @IsOptional()
  @IsString()
  @Matches(DATE_ONLY, { message: "Дата должна быть в формате YYYY-MM-DD" })
  deathDate?: string | null;

  @ApiPropertyOptional({ type: String, nullable: true })
  @IsOptional()
  @IsString()
  @MaxLength(500)
  imageUrl?: string | null;
}

export class UpdateAdminAuthorDto extends PartialType(AdminAuthorInputDto) {}

export class AdminAuthorDto {
  @ApiProperty()
  id!: string;

  @ApiProperty()
  slug!: string;

  @ApiProperty()
  name!: string;

  @ApiProperty()
  originalName!: string;

  @ApiProperty({ type: String, nullable: true })
  bio!: string | null;

  @ApiProperty({ type: String, nullable: true })
  birthDate!: string | null;

  @ApiProperty({ type: String, nullable: true })
  deathDate!: string | null;

  @ApiProperty({ type: String, nullable: true })
  imageUrl!: string | null;

  @ApiProperty()
  worksCount!: number;

  @ApiProperty({ format: "date-time" })
  createdAt!: string;

  @ApiProperty({ format: "date-time" })
  updatedAt!: string;
}

export class AdminAuthorListDto {
  @ApiProperty({ type: [AdminAuthorDto] })
  items!: AdminAuthorDto[];
}

export class AdminCharacterInputDto {
  @ApiProperty({ example: "shinji" })
  @IsString()
  @MaxLength(120)
  @Matches(SLUG, {
    message: "Slug должен состоять из латиницы, цифр и дефисов",
  })
  slug!: string;

  @ApiProperty({ example: "Синдзи Икари" })
  @IsString()
  @IsNotEmpty()
  @MaxLength(200)
  name!: string;

  @ApiProperty({ example: "Shinji Ikari" })
  @IsString()
  @IsNotEmpty()
  @MaxLength(200)
  originalName!: string;

  @ApiPropertyOptional({ type: String, nullable: true })
  @IsOptional()
  @IsString()
  @MaxLength(5000)
  bio?: string | null;

  @ApiPropertyOptional({ type: String, nullable: true })
  @IsOptional()
  @IsString()
  @MaxLength(500)
  imageUrl?: string | null;
}

export class UpdateAdminCharacterDto extends PartialType(
  AdminCharacterInputDto,
) {}

export class AdminCharacterDto {
  @ApiProperty()
  id!: string;

  @ApiProperty()
  slug!: string;

  @ApiProperty()
  name!: string;

  @ApiProperty()
  originalName!: string;

  @ApiProperty({ type: String, nullable: true })
  bio!: string | null;

  @ApiProperty({ type: String, nullable: true })
  imageUrl!: string | null;

  @ApiProperty()
  appearancesCount!: number;

  @ApiProperty({ format: "date-time" })
  createdAt!: string;

  @ApiProperty({ format: "date-time" })
  updatedAt!: string;
}

export class AdminCharacterListDto {
  @ApiProperty({ type: [AdminCharacterDto] })
  items!: AdminCharacterDto[];
}

export class AdminFranchiseInputDto {
  @ApiProperty({ example: "evangelion" })
  @IsString()
  @MaxLength(120)
  @Matches(SLUG, {
    message: "Slug должен состоять из латиницы, цифр и дефисов",
  })
  slug!: string;

  @ApiProperty({ example: "Евангелион" })
  @IsString()
  @IsNotEmpty()
  @MaxLength(200)
  title!: string;

  @ApiProperty({ example: "Neon Genesis Evangelion" })
  @IsString()
  @IsNotEmpty()
  @MaxLength(200)
  original!: string;

  @ApiPropertyOptional({ type: String, nullable: true })
  @IsOptional()
  @IsString()
  @MaxLength(5000)
  description?: string | null;

  @ApiPropertyOptional({ type: String, nullable: true })
  @IsOptional()
  @IsString()
  @MaxLength(500)
  coverImageUrl?: string | null;
}

export class UpdateAdminFranchiseDto extends PartialType(
  AdminFranchiseInputDto,
) {}

export class AdminFranchiseDto {
  @ApiProperty()
  id!: string;

  @ApiProperty()
  slug!: string;

  @ApiProperty()
  title!: string;

  @ApiProperty()
  original!: string;

  @ApiProperty({ type: String, nullable: true })
  description!: string | null;

  @ApiProperty({ type: String, nullable: true })
  coverImageUrl!: string | null;

  @ApiProperty()
  partsCount!: number;

  @ApiProperty({ format: "date-time" })
  createdAt!: string;

  @ApiProperty({ format: "date-time" })
  updatedAt!: string;
}

export class AdminFranchiseListDto {
  @ApiProperty({ type: [AdminFranchiseDto] })
  items!: AdminFranchiseDto[];
}
