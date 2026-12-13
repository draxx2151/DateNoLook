import { PrismaClient } from "@prisma/client";

declare global {
  // eslint-disable-next-line no-var
  var __datenolookPrisma: PrismaClient | undefined;
}

export function createPrismaClient(databaseUrl?: string): PrismaClient {
  return new PrismaClient(
    databaseUrl
      ? {
          datasources: {
            db: { url: databaseUrl },
          },
        }
      : undefined
  );
}

export const prisma: PrismaClient =
  globalThis.__datenolookPrisma ?? createPrismaClient();

if (process.env.NODE_ENV !== "production") {
  globalThis.__datenolookPrisma = prisma;
}
