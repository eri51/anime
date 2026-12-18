import "reflect-metadata";

import { Logger } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { NestFactory } from "@nestjs/core";
import { SwaggerModule } from "@nestjs/swagger";

import { AppModule } from "./app.module.js";
import {
  configureApplication,
  createSwaggerDocument,
  isSwaggerEnabled,
} from "./app.setup.js";

async function bootstrap(): Promise<void> {
  const app = await NestFactory.create(AppModule);
  const config = app.get(ConfigService);
  const swaggerEnabled = isSwaggerEnabled(config);

  configureApplication(app);

  if (swaggerEnabled) {
    const document = createSwaggerDocument(app);
    SwaggerModule.setup("api/docs", app, document);
  }

  const port = Number(config.get<string>("PORT") ?? 4000);
  await app.listen(port);

  const logger = new Logger("Bootstrap");
  logger.log(`API: http://localhost:${port}/api/v1/health`);
  if (swaggerEnabled) {
    logger.log(`Swagger: http://localhost:${port}/api/docs`);
  }
}

await bootstrap();
