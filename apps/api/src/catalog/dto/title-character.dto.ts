import { ApiProperty } from "@nestjs/swagger";

export class TitleCharacterDto {
  @ApiProperty({
    description: "Стабильный идентификатор персонажа внутри тайтла",
    example: "shinji",
  })
  id!: string;

  @ApiProperty({ example: "Синдзи Икари" })
  name!: string;

  @ApiProperty({ example: "Shinji Ikari" })
  originalName!: string;

  @ApiProperty({ example: "Пилот Евы-01" })
  role!: string;

  @ApiProperty({ example: "СИНХРОНИЗАЦИЯ 41 → 79%" })
  spec!: string;

  @ApiProperty({ example: "#6aa8ff" })
  accent!: string;

  @ApiProperty({ example: "«Я не хочу быть нужным. Но, наверное, всё-таки хочу»." })
  quote!: string;

  @ApiProperty({ example: "Краткая характеристика персонажа." })
  note!: string;

  @ApiProperty({
    type: String,
    nullable: true,
    description:
      "URL загруженного изображения персонажа; null, если изображение не задано",
    example: "/api/v1/media/characters/6a8e2f3e-0d2a-4b4f-b7a3-8f1f5c9b3c11.jpg",
  })
  imageUrl!: string | null;
}
