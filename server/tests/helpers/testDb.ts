import "dotenv/config";
import type { PrismaClient } from "@prisma/client";
import { seedDevelopmentCampuses } from "../../prisma/seed.js";
import { loadEnvConfig, type EnvConfig } from "../../src/config/env.js";
import { createPrismaClient } from "../../src/db/prisma.js";

export function resolveTestEnv(): EnvConfig {
  const testDbUrl =
    process.env.TEST_DATABASE_URL || process.env.DATABASE_URL || "";

  if (!testDbUrl) {
    throw new Error(
      "TEST_DATABASE_URL (or DATABASE_URL pointing to an isolated test DB) is required to run integration tests."
    );
  }

  let parsedTestDbName = "";
  try {
    parsedTestDbName = new URL(testDbUrl).pathname.replace(/^\/+/, "");
  } catch {
    throw new Error("TEST_DATABASE_URL must be a valid PostgreSQL URL.");
  }

  // Safety guard: refuse to run destructive integration tests against dev, prod, or non-test databases
  if (
    parsedTestDbName === "datenolook_dev" ||
    parsedTestDbName.includes("prod") ||
    !parsedTestDbName.endsWith("_test")
  ) {
    throw new Error(
      `Refusing to run destructive integration tests against non-test database "${parsedTestDbName}". Set TEST_DATABASE_URL to an isolated *_test database (e.g. datenolook_test).`
    );
  }

  if (
    process.env.DATABASE_URL &&
    process.env.TEST_DATABASE_URL &&
    process.env.DATABASE_URL === process.env.TEST_DATABASE_URL
  ) {
    throw new Error(
      "TEST_DATABASE_URL must target a separate database from DATABASE_URL."
    );
  }

  return loadEnvConfig({
    ...process.env,
    NODE_ENV: "test",
    DATABASE_URL: testDbUrl,
    TEST_DATABASE_URL: testDbUrl,
    SESSION_SECRET:
      process.env.SESSION_SECRET && process.env.SESSION_SECRET.length >= 32
        ? process.env.SESSION_SECRET
        : "test-only-session-secret-key-minimum-32-chars",
    SMTP_ENABLED: "false",
  });
}

export function createTestPrisma(env: EnvConfig): PrismaClient {
  return createPrismaClient(env.DATABASE_URL);
}

export async function resetAndSeedTestDb(prisma: PrismaClient): Promise<void> {
  await prisma.$transaction([
    prisma.session.deleteMany(),
    prisma.studentVerification.deleteMany(),
    prisma.user.deleteMany(),
    prisma.campusEmailDomain.deleteMany(),
    prisma.campus.deleteMany(),
  ]);

  await seedDevelopmentCampuses(prisma);
}
