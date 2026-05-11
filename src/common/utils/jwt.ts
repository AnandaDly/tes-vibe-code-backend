import jwt from "jsonwebtoken";
import { env } from "../../config/env";
import { AuthUser } from "../types/auth.type";

type JwtPayload = {
  sub: string;
  email: string;
  role: AuthUser["role"];
};

export const signAccessToken = (payload: AuthUser): string => {
  const signOptions: jwt.SignOptions = {
    subject: payload.userId,
    expiresIn: env.JWT_EXPIRES_IN as jwt.SignOptions["expiresIn"],
  };

  return jwt.sign(
    {
      email: payload.email,
      role: payload.role,
    },
    env.JWT_SECRET,
    signOptions,
  );
};

export const verifyAccessToken = (token: string): AuthUser => {
  const decoded = jwt.verify(token, env.JWT_SECRET) as jwt.JwtPayload & JwtPayload;

  if (!decoded.sub || !decoded.email || !decoded.role) {
    throw new Error("Invalid token payload");
  }

  return {
    userId: decoded.sub,
    email: decoded.email,
    role: decoded.role,
  };
};
