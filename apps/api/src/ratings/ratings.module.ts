import { Module } from "@nestjs/common";

import { AuthModule } from "../auth/auth.module.js";
import { UserActionsModule } from "../history/user-actions.module.js";
import { PrismaModule } from "../prisma/prisma.module.js";
import { MeRatingsController } from "./me-ratings.controller.js";
import { RatingsService } from "./ratings.service.js";
import { TitleRatingsController } from "./title-ratings.controller.js";

@Module({
  imports: [PrismaModule, AuthModule, UserActionsModule],
  controllers: [MeRatingsController, TitleRatingsController],
  providers: [RatingsService],
  exports: [RatingsService],
})
export class RatingsModule {}
