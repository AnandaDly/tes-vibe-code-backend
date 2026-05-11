import { NextFunction, Request, Response } from "express";
import { ZodSchema } from "zod";
import { sendError } from "../utils/api-response";

type RequestSchemas = {
  body?: ZodSchema;
  params?: ZodSchema;
  query?: ZodSchema;
};

export const validateRequest = (schemas: RequestSchemas) => {
  return (req: Request, res: Response, next: NextFunction): Response | void => {
    if (schemas.body) {
      const result = schemas.body.safeParse(req.body);
      if (!result.success) {
        return sendError(
          res,
          400,
          "Validation failed",
          result.error.issues.map((issue) => ({
            field: issue.path.join(".") || "body",
            message: issue.message,
          })),
        );
      }
      req.body = result.data;
    }

    if (schemas.params) {
      const result = schemas.params.safeParse(req.params);
      if (!result.success) {
        return sendError(
          res,
          400,
          "Validation failed",
          result.error.issues.map((issue) => ({
            field: issue.path.join(".") || "params",
            message: issue.message,
          })),
        );
      }
      req.params = result.data as Request["params"];
    }

    if (schemas.query) {
      const result = schemas.query.safeParse(req.query);
      if (!result.success) {
        return sendError(
          res,
          400,
          "Validation failed",
          result.error.issues.map((issue) => ({
            field: issue.path.join(".") || "query",
            message: issue.message,
          })),
        );
      }
      req.query = result.data as Request["query"];
    }

    next();
  };
};
