import { afterEach, describe, expect, it } from "vitest";
import { resolveTestEnv } from "./helpers/testDb.js";

describe("Test database isolation guard", () => {
  const originalTestDbUrl = process.env.TEST_DATABASE_URL;
  const originalDbUrl = process.env.DATABASE_URL;

  afterEach(() => {
    if (originalTestDbUrl === undefined) {
      delete process.env.TEST_DATABASE_URL;
    } else {
      process.env.TEST_DATABASE_URL = originalTestDbUrl;
    }

    if (originalDbUrl === undefined) {
      delete process.env.DATABASE_URL;
    } else {
      process.env.DATABASE_URL = originalDbUrl;
    }
  });

  it("rejects running tests when target resolves to datenolook_dev", () => {
    process.env.TEST_DATABASE_URL =
      "postgresql://postgres:placeholder@localhost:5432/datenolook_dev";
    process.env.DATABASE_URL =
      "postgresql://postgres:placeholder@localhost:5432/datenolook_dev";

    expect(() => resolveTestEnv()).toThrow(/datenolook_dev/);
  });

  it("rejects running tests when TEST_DATABASE_URL equals DATABASE_URL", () => {
    process.env.DATABASE_URL =
      "postgresql://postgres:placeholder@localhost:5432/datenolook_test";
    process.env.TEST_DATABASE_URL =
      "postgresql://postgres:placeholder@localhost:5432/datenolook_test";

    expect(() => resolveTestEnv()).toThrow(/separate database/);
  });

  it("resolves exclusively to datenolook_test under configured env", () => {
    const resolved = resolveTestEnv();
    expect(new URL(resolved.DATABASE_URL).pathname).toBe("/datenolook_test");
  });
});
