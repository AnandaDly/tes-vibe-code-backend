import { UserRole } from "@prisma/client";
import { NextFunction, Request, Response } from "express";
import { AppError } from "../errors/app-error";
import { verifyAccessToken } from "../utils/jwt";

export const authenticate = (req: Request, _res: Response, next: NextFunction): void => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    throw new AppError(401, "Unauthorized");
  }

  const token = authHeader.slice("Bearer ".length).trim();
  if (!token) {
    throw new AppError(401, "Unauthorized");
  }

  try {
    req.authUser = verifyAccessToken(token);
    next();
  } catch {
    throw new AppError(401, "Invalid or expired token");
  }
};

export const authorize = (...roles: UserRole[]) => {
  return (req: Request, _res: Response, next: NextFunction): void => {
    if (!req.authUser) {
      throw new AppError(401, "Unauthorized");
    }

    if (roles.length > 0 && !roles.includes(req.authUser.role)) {
      throw new AppError(403, "Forbidden");
    }

    next();
  };
};

export const authorizeSelfOrRoles = (paramKey: string, ...roles: UserRole[]) => {
  return (req: Request, _res: Response, next: NextFunction): void => {
    if (!req.authUser) {
      throw new AppError(401, "Unauthorized");
    }

    const ownerId = req.params[paramKey];
    if (ownerId && ownerId === req.authUser.userId) {
      next();
      return;
    }

    if (roles.includes(req.authUser.role)) {
      next();
      return;
    }

    throw new AppError(403, "Forbidden");
  };
};
