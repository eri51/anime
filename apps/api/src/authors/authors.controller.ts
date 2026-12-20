import { Controller, Get, Param } from "@nestjs/common";
import {
  ApiNotFoundResponse,
  ApiOkResponse,
  ApiOperation,
  ApiParam,
  ApiTags,
} from "@nestjs/swagger";

import { AuthorsService } from "./authors.service.js";
import { AuthorDetailDto, AuthorListDto } from "./dto/author.dto.js";

@ApiTags("authors")
@Controller({ path: "authors", version: "1" })
export class AuthorsController {
  constructor(private readonly authorsService: AuthorsService) {}

  @Get()
  @ApiOperation({ summary: "Список авторов" })
  @ApiOkResponse({ type: AuthorListDto })
  list(): Promise<AuthorListDto> {
    return this.authorsService.listAuthors();
  }

  @Get(":slug")
  @ApiOperation({
    summary: "Автор и его работы",
    description:
      "Возвращает автора, биографию и опубликованные аниме и мангу с его участием.",
  })
  @ApiParam({ name: "slug", example: "hideaki-anno" })
  @ApiOkResponse({ type: AuthorDetailDto })
  @ApiNotFoundResponse({ description: "Автор не найден" })
  getBySlug(@Param("slug") slug: string): Promise<AuthorDetailDto> {
    return this.authorsService.getAuthorBySlug(slug);
  }
}
