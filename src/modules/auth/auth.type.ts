import { UserRole } from "@prisma/client";

export type RegisterDto = {
  name: string;
  email: string;
  password: string;
};

export type LoginDto = {
  email: string;
  password: string;
};

export type AuthUserDto = {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  createdAt: Date;
  updatedAt: Date;
};

export type AuthResponseDto = {
  accessToken: string;
  user: AuthUserDto;
};
