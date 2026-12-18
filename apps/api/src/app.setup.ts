import {
  INestApplication,
  ValidationPipe,
  VersioningType,
} from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import {
  DocumentBuilder,
  OpenAPIObject,
  SwaggerModule,
} from "@nestjs/swagger";

export function configureApplication(app: INestApplication): void {
  app.setGlobalPrefix("api");
  app.enableVersioning({
    type: VersioningType.URI,
    defaultVersion: "1",
  });
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    }),
  );
  app.enableShutdownHooks();
}

export function isSwaggerEnabled(config: ConfigService): boolean {
  return (
    config.get<string>("SWAGGER_ENABLED") === "true" ||
    config.get<string>("NODE_ENV") !== "production"
  );
}

export function createSwaggerDocument(app: INestApplication): OpenAPIObject {
  const swaggerConfig = new DocumentBuilder()
    .setTitle("Kadroteka API")
    .setDescription("API каталога и пользовательских коллекций «Кадротеки»")
    .setVersion("1.0")
    .build();

  return SwaggerModule.createDocument(app, swaggerConfig);
}
