import { UserRole } from "@prisma/client";
import { z } from "zod";

export const userIdParamSchema = z.object({
  id: z.string().uuid("Invalid user id"),
});

export const createUserBodySchema = z.object({
  name: z.string().trim().min(1, "Name is required"),
  email: z.string().email("Invalid email format").transform((value) => value.toLowerCase()),
  password: z.string().min(8, "Password must be at least 8 characters"),
  role: z.nativeEnum(UserRole).optional(),
});

export const updateUserBodySchema = z
  .object({
    name: z.string().trim().min(1, "Name cannot be empty").optional(),
    email: z.string().email("Invalid email format").transform((value) => value.toLowerCase()).optional(),
    password: z.string().min(8, "Password must be at least 8 characters").optional(),
    role: z.nativeEnum(UserRole).optional(),
  })
  .refine((data) => Object.keys(data).length > 0, {
    message: "At least one field must be provided",
    path: ["body"],
  });
