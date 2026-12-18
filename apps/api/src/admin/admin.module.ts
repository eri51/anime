import { Module } from "@nestjs/common";

import { AuthModule } from "../auth/auth.module.js";
import { PrismaModule } from "../prisma/prisma.module.js";
import { AdminTitlesController } from "./admin-titles.controller.js";
import { AdminTitlesService } from "./admin-titles.service.js";

@Module({
  imports: [PrismaModule, AuthModule],
  controllers: [AdminTitlesController],
  providers: [AdminTitlesService],
})
export class AdminModule {}
