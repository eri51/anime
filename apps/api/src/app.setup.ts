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

function trustProxySetting(value: string | undefined): boolean | number | string {
  const normalized = value?.trim();

  if (!normalized) return "loopback";
  if (normalized === "true") return true;
  if (normalized === "false") return false;
  if (/^\d+$/.test(normalized)) return Number(normalized);
  return normalized;
}

export function configureApplication(app: INestApplication): void {
  const config = app.get(ConfigService);

  app.getHttpAdapter().getInstance().set(
    "trust proxy",
    trustProxySetting(config.get<string>("TRUST_PROXY")),
  );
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
