import { Prisma, User } from "@prisma/client";
import { prisma } from "../../database/prisma";
import { CreateUserDto, UpdateUserDto, UserResponseDto } from "./user.type";

const userPublicSelect = {
  id: true,
  name: true,
  email: true,
  role: true,
  createdAt: true,
  updatedAt: true,
} satisfies Prisma.UserSelect;

export class UserRepository {
  findAll(): Promise<UserResponseDto[]> {
    return prisma.user.findMany({
      select: userPublicSelect,
      orderBy: { createdAt: "desc" },
    });
  }

  findById(id: string): Promise<UserResponseDto | null> {
    return prisma.user.findUnique({
      where: { id },
      select: userPublicSelect,
    });
  }

  findByEmail(email: string): Promise<Pick<User, "id" | "email"> | null> {
    return prisma.user.findUnique({
      where: { email },
      select: {
        id: true,
        email: true,
      },
    });
  }

  create(data: CreateUserDto & { passwordHash: string }): Promise<UserResponseDto> {
    return prisma.user.create({
      data: {
        name: data.name,
        email: data.email,
        passwordHash: data.passwordHash,
        role: data.role,
      },
      select: userPublicSelect,
    });
  }

  update(id: string, data: UpdateUserDto & { passwordHash?: string }): Promise<UserResponseDto> {
    return prisma.user.update({
      where: { id },
      data: {
        name: data.name,
        email: data.email,
        role: data.role,
        ...(data.passwordHash ? { passwordHash: data.passwordHash } : {}),
      },
      select: userPublicSelect,
    });
  }

  delete(id: string): Promise<UserResponseDto> {
    return prisma.user.delete({
      where: { id },
      select: userPublicSelect,
    });
  }
}
