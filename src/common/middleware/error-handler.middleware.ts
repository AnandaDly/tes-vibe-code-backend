import { NextFunction, Request, Response } from "express";
import { Prisma } from "@prisma/client";
import { ZodError } from "zod";
import { AppError } from "../errors/app-error";
import { sendError } from "../utils/api-response";

export const errorHandlerMiddleware = (
  err: unknown,
  _req: Request,
  res: Response,
  _next: NextFunction,
): Response => {
  if (err instanceof AppError) {
    return sendError(res, err.statusCode, err.message, err.errors);
  }

  if (err instanceof ZodError) {
    return sendError(
      res,
      400,
      "Validation failed",
      err.issues.map((issue) => ({
        field: issue.path.join(".") || "unknown",
        message: issue.message,
      })),
    );
  }

  if (err instanceof Prisma.PrismaClientKnownRequestError) {
    if (err.code === "P2002") {
      return sendError(res, 409, "Unique constraint violation");
    }

    if (err.code === "P2025") {
      return sendError(res, 404, "Resource not found");
    }
  }

  return sendError(res, 500, "Internal server error");
};
