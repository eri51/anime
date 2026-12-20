import { Module } from "@nestjs/common";

import { PrismaModule } from "../prisma/prisma.module.js";
import { FranchisesController } from "./franchises.controller.js";
import { FranchisesService } from "./franchises.service.js";

@Module({
  imports: [PrismaModule],
  controllers: [FranchisesController],
  providers: [FranchisesService],
  exports: [FranchisesService],
})
export class FranchisesModule {}
