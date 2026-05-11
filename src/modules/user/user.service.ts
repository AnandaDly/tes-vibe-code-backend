import bcrypt from "bcrypt";
import { AppError } from "../../common/errors/app-error";
import { CreateUserDto, UpdateUserDto, UserResponseDto } from "./user.type";
import { UserRepository } from "./user.repository";

const SALT_ROUNDS = 10;

export class UserService {
  constructor(private readonly userRepository: UserRepository) {}

  async getUsers(): Promise<UserResponseDto[]> {
    return this.userRepository.findAll();
  }

  async getUserById(id: string): Promise<UserResponseDto> {
    const user = await this.userRepository.findById(id);
    if (!user) {
      throw new AppError(404, "User not found");
    }

    return user;
  }

  async createUser(payload: CreateUserDto): Promise<UserResponseDto> {
    const existingUser = await this.userRepository.findByEmail(payload.email);
    if (existingUser) {
      throw new AppError(409, "Email already in use");
    }

    const passwordHash = await bcrypt.hash(payload.password, SALT_ROUNDS);

    return this.userRepository.create({
      ...payload,
      passwordHash,
    });
  }

  async updateUser(id: string, payload: UpdateUserDto): Promise<UserResponseDto> {
    await this.ensureUserExists(id);

    if (payload.email) {
      const existingUser = await this.userRepository.findByEmail(payload.email);
      if (existingUser && existingUser.id !== id) {
        throw new AppError(409, "Email already in use");
      }
    }

    const passwordHash = payload.password
      ? await bcrypt.hash(payload.password, SALT_ROUNDS)
      : undefined;

    return this.userRepository.update(id, {
      ...payload,
      ...(passwordHash ? { passwordHash } : {}),
    });
  }

  async deleteUser(id: string): Promise<UserResponseDto> {
    await this.ensureUserExists(id);
    return this.userRepository.delete(id);
  }

  private async ensureUserExists(id: string): Promise<void> {
    const user = await this.userRepository.findById(id);
    if (!user) {
      throw new AppError(404, "User not found");
    }
  }
}
