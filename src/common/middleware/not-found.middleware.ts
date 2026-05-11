import { NextFunction, Request, Response } from "express";
import { sendError } from "../utils/api-response";

export const notFoundMiddleware = (req: Request, res: Response, _next: NextFunction): Response => {
  return sendError(res, 404, `Route ${req.method} ${req.originalUrl} not found`);
};
