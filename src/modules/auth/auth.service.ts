import bcrypt from "bcrypt";
import { AppError } from "../../common/errors/app-error";
import { signAccessToken } from "../../common/utils/jwt";
import { AuthRepository } from "./auth.repository";
import { AuthResponseDto, LoginDto, RegisterDto } from "./auth.type";

const SALT_ROUNDS = 10;

export class AuthService {
  constructor(private readonly authRepository: AuthRepository) {}

  async register(payload: RegisterDto): Promise<AuthResponseDto> {
    const existing = await this.authRepository.findByEmailForAuth(payload.email);
    if (existing) {
      throw new AppError(409, "Email already in use");
    }

    const passwordHash = await bcrypt.hash(payload.password, SALT_ROUNDS);
    const user = await this.authRepository.createUser({
      ...payload,
      passwordHash,
    });

    const accessToken = signAccessToken({
      userId: user.id,
      email: user.email,
      role: user.role,
    });

    return {
      accessToken,
      user,
    };
  }

  async login(payload: LoginDto): Promise<AuthResponseDto> {
    const user = await this.authRepository.findByEmailForAuth(payload.email);
    if (!user) {
      throw new AppError(401, "Invalid credentials");
    }

    const isPasswordValid = await bcrypt.compare(payload.password, user.passwordHash);
    if (!isPasswordValid) {
      throw new AppError(401, "Invalid credentials");
    }

    const accessToken = signAccessToken({
      userId: user.id,
      email: user.email,
      role: user.role,
    });

    return {
      accessToken,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        createdAt: user.createdAt,
        updatedAt: user.updatedAt,
      },
    };
  }
}
