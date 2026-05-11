import { z } from "zod";

export const registerBodySchema = z.object({
  name: z.string().trim().min(1, "Name is required"),
  email: z.string().email("Invalid email format").transform((value) => value.toLowerCase()),
  password: z.string().min(8, "Password must be at least 8 characters"),
});

export const loginBodySchema = z.object({
  email: z.string().email("Invalid email format").transform((value) => value.toLowerCase()),
  password: z.string().min(1, "Password is required"),
});
