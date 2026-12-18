import { Module } from "@nestjs/common";

import { PrismaModule } from "../prisma/prisma.module.js";
import { UserActionsService } from "./user-actions.service.js";

@Module({
  imports: [PrismaModule],
  providers: [UserActionsService],
  exports: [UserActionsService],
})
export class UserActionsModule {}
