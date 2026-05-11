import { UserRole } from "@prisma/client";

export type UserResponseDto = {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  createdAt: Date;
  updatedAt: Date;
};

export type CreateUserDto = {
  name: string;
  email: string;
  password: string;
  role?: UserRole;
};

export type UpdateUserDto = {
  name?: string;
  email?: string;
  password?: string;
  role?: UserRole;
};

export type UserIdParam = {
  id: string;
};
