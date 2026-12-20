import { Module } from "@nestjs/common";
import { ConfigModule } from "@nestjs/config";
import { APP_GUARD } from "@nestjs/core";

import { AdminModule } from "./admin/admin.module.js";
import { AuthModule } from "./auth/auth.module.js";
import { CsrfOriginGuard } from "./auth/csrf-origin.guard.js";
import { AuthorsModule } from "./authors/authors.module.js";
import { CatalogModule } from "./catalog/catalog.module.js";
import { CharactersModule } from "./characters/characters.module.js";
import { FranchisesModule } from "./franchises/franchises.module.js";
import { HealthModule } from "./health/health.module.js";
import { HistoryModule } from "./history/history.module.js";
import { LibraryModule } from "./library/library.module.js";
import { ProfilesModule } from "./profiles/profiles.module.js";
import { RatingsModule } from "./ratings/ratings.module.js";

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      cache: true,
    }),
    HealthModule,
    CatalogModule,
    AuthorsModule,
    CharactersModule,
    FranchisesModule,
    AuthModule,
    AdminModule,
    LibraryModule,
    RatingsModule,
    HistoryModule,
    ProfilesModule,
  ],
  providers: [
    {
      provide: APP_GUARD,
      useClass: CsrfOriginGuard,
    },
  ],
})
export class AppModule {}
