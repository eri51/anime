import { Module } from "@nestjs/common";

import { AuthModule } from "../auth/auth.module.js";
import { UserActionsModule } from "../history/user-actions.module.js";
import { PrismaModule } from "../prisma/prisma.module.js";
import { RatingsModule } from "../ratings/ratings.module.js";
import { LibraryService } from "./library.service.js";
import { MeLibraryController } from "./me-library.controller.js";

@Module({
  imports: [PrismaModule, AuthModule, RatingsModule, UserActionsModule],
  controllers: [MeLibraryController],
  providers: [LibraryService],
})
export class LibraryModule {}
