import { Prisma, UserRole } from "@prisma/client";
import { prisma } from "../../database/prisma";
import { AuthUserDto, RegisterDto } from "./auth.type";

const authUserSelect = {
  id: true,
  name: true,
  email: true,
  role: true,
  createdAt: true,
  updatedAt: true,
} satisfies Prisma.UserSelect;

export class AuthRepository {
  findByEmailForAuth(email: string): Promise<{
    id: string;
    name: string;
    email: string;
    role: UserRole;
    passwordHash: string;
    createdAt: Date;
    updatedAt: Date;
  } | null> {
    return prisma.user.findUnique({
      where: { email },
      select: {
        ...authUserSelect,
        passwordHash: true,
      },
    });
  }

  createUser(data: RegisterDto & { passwordHash: string }): Promise<AuthUserDto> {
    return prisma.user.create({
      data: {
        name: data.name,
        email: data.email,
        passwordHash: data.passwordHash,
        role: UserRole.CUSTOMER,
      },
      select: authUserSelect,
    });
  }
}
