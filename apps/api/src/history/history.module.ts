import { Module } from "@nestjs/common";

import { AuthModule } from "../auth/auth.module.js";
import { MeHistoryController } from "./me-history.controller.js";
import { UserActionsModule } from "./user-actions.module.js";

@Module({
  imports: [AuthModule, UserActionsModule],
  controllers: [MeHistoryController],
})
export class HistoryModule {}
