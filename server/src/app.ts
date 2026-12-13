import cookieParser from "cookie-parser";
import cors from "cors";
import express, { type Express } from "express";
import helmet from "helmet";
import type { PrismaClient } from "@prisma/client";
import type { EnvConfig } from "./config/env.js";
import { AppError } from "./errors/appError.js";
import { createErrorHandler } from "./middleware/errorHandler.js";
import { createAuthRouter } from "./routes/authRoutes.js";
import { createCampusRouter } from "./routes/campusRoutes.js";
import { createHealthRouter } from "./routes/healthRoutes.js";
import { createAuthService } from "./services/authService.js";
import {
  createEmailAdapter,
  type EmailAdapter,
} from "./services/emailService.js";

export interface AppDependencies {
  prisma: PrismaClient;
  env: EnvConfig;
  emailAdapter?: EmailAdapter;
}

export function createApp({
  prisma,
  env,
  emailAdapter = createEmailAdapter(env),
}: AppDependencies): Express {
  const app = express();

  app.disable("x-powered-by");
  app.use(helmet());
  app.use(
    cors({
      origin: env.FRONTEND_URL,
      credentials: true,
    })
  );
  app.use(express.json({ limit: "64kb" }));
  app.use(cookieParser());

  const authService = createAuthService(prisma, env, emailAdapter);

  app.use("/health", createHealthRouter(prisma));
  app.use("/api/v1/campuses", createCampusRouter(prisma));
  app.use("/api/v1/auth", createAuthRouter(prisma, authService, env));

  app.use((_req, _res, next) => {
    next(new AppError(404, "NOT_FOUND", "The requested endpoint does not exist."));
  });

  app.use(createErrorHandler(env.NODE_ENV));

  return app;
}
