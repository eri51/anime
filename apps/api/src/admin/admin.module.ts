import { Module } from "@nestjs/common";

import { AuthModule } from "../auth/auth.module.js";
import { PrismaModule } from "../prisma/prisma.module.js";
import { StorageModule } from "../storage/storage.module.js";
import { AdminRelationsController } from "./admin-relations.controller.js";
import { AdminRelationsService } from "./admin-relations.service.js";
import { AdminStorageController } from "./admin-storage.controller.js";
import { AdminStorageService } from "./admin-storage.service.js";
import { AdminTitlesController } from "./admin-titles.controller.js";
import { AdminTitlesService } from "./admin-titles.service.js";

@Module({
  imports: [PrismaModule, AuthModule, StorageModule],
  controllers: [
    AdminTitlesController,
    AdminStorageController,
    AdminRelationsController,
  ],
  providers: [
    AdminTitlesService,
    AdminStorageService,
    AdminRelationsService,
  ],
})
export class AdminModule {}
