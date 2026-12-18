import { Module } from "@nestjs/common";

import { PrismaModule } from "../prisma/prisma.module.js";
import { CatalogService } from "./catalog.service.js";
import { TagsController } from "./tags.controller.js";
import { TitlesController } from "./titles.controller.js";

@Module({
  imports: [PrismaModule],
  controllers: [TitlesController, TagsController],
  providers: [CatalogService],
})
export class CatalogModule {}
