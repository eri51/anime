import { writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";

import { NestFactory } from "@nestjs/core";

import { AppModule } from "../dist/app.module.js";
import {
  configureApplication,
  createSwaggerDocument,
} from "../dist/app.setup.js";

process.env.DATABASE_URL ??=
  "postgresql://openapi:openapi@localhost:5432/openapi";

const app = await NestFactory.create(AppModule, { logger: false });
configureApplication(app);

const document = createSwaggerDocument(app);
const target = fileURLToPath(new URL("../openapi.json", import.meta.url));

await writeFile(target, `${JSON.stringify(document, null, 2)}\n`, "utf8");
await app.close();

console.log(`OpenAPI записан: ${target}`);
