import { Router } from "express";
import type { PrismaClient } from "@prisma/client";
import {
  getPublicCampusByCode,
  listPublicCampuses,
} from "../services/campusService.js";
import { campusCodeParamSchema } from "../validators/campusValidators.js";

export function createCampusRouter(prisma: PrismaClient): Router {
  const router = Router();

  router.get("/", async (_req, res, next) => {
    try {
      const campuses = await listPublicCampuses(prisma);
      res.status(200).json({ campuses });
    } catch (err) {
      next(err);
    }
  });

  router.get("/:code", async (req, res, next) => {
    try {
      const { code } = campusCodeParamSchema.parse(req.params);
      const campus = await getPublicCampusByCode(prisma, code);
      res.status(200).json({ campus });
    } catch (err) {
      next(err);
    }
  });

  return router;
}
