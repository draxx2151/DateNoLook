import type { NextFunction, Request, Response } from "express";
import { Prisma } from "@prisma/client";
import { ZodError } from "zod";
import { AppError } from "../errors/appError.js";

export function createErrorHandler(nodeEnv: string) {
  return function errorHandler(
    err: unknown,
    _req: Request,
    res: Response,
    _next: NextFunction
  ): void {
    if (err instanceof AppError) {
      res.status(err.statusCode).json({
        error: {
          code: err.code,
          message: err.message,
          ...(nodeEnv !== "production" && err.details
            ? { details: err.details }
            : {}),
        },
      });
      return;
    }

    if (err instanceof ZodError) {
      res.status(400).json({
        error: {
          code: "VALIDATION_ERROR",
          message: "Request validation failed.",
          issues: err.issues.map((issue) => ({
            field: issue.path.join("."),
            message: issue.message,
          })),
        },
      });
      return;
    }

    if (err instanceof Prisma.PrismaClientKnownRequestError) {
      if (err.code === "P2002") {
        res.status(409).json({
          error: {
            code: "EMAIL_ALREADY_REGISTERED",
            message: "A record with this unique identifier already exists.",
          },
        });
        return;
      }

      res.status(500).json({
        error: {
          code: "DATABASE_ERROR",
          message: "A database error occurred while processing your request.",
        },
      });
      return;
    }

    if (nodeEnv !== "production") {
      console.error("[server-error]", err);
    }

    res.status(500).json({
      error: {
        code: "INTERNAL_ERROR",
        message: "An unexpected error occurred.",
      },
    });
  };
}
