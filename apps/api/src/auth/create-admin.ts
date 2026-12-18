import "dotenv/config";

import { PrismaPg } from "@prisma/adapter-pg";

import {
  AuthProvider,
  PrismaClient,
  UserRole,
} from "../generated/prisma/client.js";
import { normalizeEmail } from "./auth.utils.js";
import { hashPassword } from "./password.js";

function readRequiredEnv(name: string): string {
  const value = process.env[name]?.trim();
  if (!value) {
    throw new Error(`Не задана переменная ${name}`);
  }
  return value;
}

async function main(): Promise<void> {
  const email = normalizeEmail(readRequiredEnv("ADMIN_EMAIL"));
  const password = readRequiredEnv("ADMIN_PASSWORD");
  const displayName = process.env["ADMIN_NAME"]?.trim();

  if (password.length < 8) {
    throw new Error("ADMIN_PASSWORD должен быть не короче 8 символов");
  }

  const databaseUrl = readRequiredEnv("DATABASE_URL");
  const prisma = new PrismaClient({
    adapter: new PrismaPg({ connectionString: databaseUrl }),
  });

  try {
    const passwordHash = await hashPassword(password);
    const existing = await prisma.authIdentity.findUnique({
      where: {
        provider_subject: {
          provider: AuthProvider.LOCAL,
          subject: email,
        },
      },
    });

    if (existing) {
      await prisma.$transaction([
        prisma.user.update({
          where: { id: existing.userId },
          data: {
            role: UserRole.ADMIN,
            ...(displayName ? { displayName } : {}),
          },
        }),
        prisma.authIdentity.update({
          where: { id: existing.id },
          data: { email, passwordHash },
        }),
      ]);

      console.log(`Администратор обновлён: ${email}`);
    } else {
      await prisma.user.create({
        data: {
          displayName: displayName || "Администратор",
          profilePublic: false,
          role: UserRole.ADMIN,
          identities: {
            create: {
              provider: AuthProvider.LOCAL,
              subject: email,
              email,
              passwordHash,
            },
          },
        },
      });

      console.log(`Администратор создан: ${email}`);
    }
  } finally {
    await prisma.$disconnect();
  }
}

try {
  await main();
} catch (error) {
  console.error(error instanceof Error ? error.message : String(error));
  process.exitCode = 1;
}
