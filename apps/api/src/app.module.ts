import { Module } from "@nestjs/common";
import { ConfigModule } from "@nestjs/config";

import { CatalogModule } from "./catalog/catalog.module.js";
import { HealthModule } from "./health/health.module.js";

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      cache: true,
    }),
    HealthModule,
    CatalogModule,
  ],
})
export class AppModule {}
