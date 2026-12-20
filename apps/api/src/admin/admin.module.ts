import { Module } from "@nestjs/common";

import { AuthModule } from "../auth/auth.module.js";
import { PrismaModule } from "../prisma/prisma.module.js";
import { StorageModule } from "../storage/storage.module.js";
import { AdminAuthorsController } from "./admin-authors.controller.js";
import { AdminAuthorsService } from "./admin-authors.service.js";
import { AdminCharactersController } from "./admin-characters.controller.js";
import { AdminCharactersService } from "./admin-characters.service.js";
import { AdminFranchisesController } from "./admin-franchises.controller.js";
import { AdminFranchisesService } from "./admin-franchises.service.js";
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
    AdminAuthorsController,
    AdminCharactersController,
    AdminFranchisesController,
    AdminStorageController,
    AdminRelationsController,
  ],
  providers: [
    AdminTitlesService,
    AdminAuthorsService,
    AdminCharactersService,
    AdminFranchisesService,
    AdminStorageService,
    AdminRelationsService,
  ],
})
export class AdminModule {}
