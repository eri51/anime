import { Module } from "@nestjs/common";

import { PrismaModule } from "../prisma/prisma.module.js";
import { CatalogController } from "./catalog.controller.js";
import { CatalogService } from "./catalog.service.js";
import { TitlesController } from "./titles.controller.js";

@Module({
  imports: [PrismaModule],
  controllers: [TitlesController, CatalogController],
  providers: [CatalogService],
})
export class CatalogModule {}
