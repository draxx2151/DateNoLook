import { Router } from "express";
import type { PrismaClient } from "@prisma/client";

export function createHealthRouter(prisma: PrismaClient): Router {
  const router = Router();

  router.get("/", async (_req, res) => {
    try {
      await prisma.$queryRaw`SELECT 1`;
      res.status(200).json({
        status: "ok",
        database: "connected",
        timestamp: new Date().toISOString(),
      });
    } catch {
      // Never leak database error messages, connection strings, or credentials
      res.status(503).json({
        status: "degraded",
        database: "unavailable",
        timestamp: new Date().toISOString(),
      });
    }
  });

  return router;
}
