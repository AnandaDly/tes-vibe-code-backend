import { Request, Response } from "express";
import { sendSuccess } from "../../common/utils/api-response";
import { AuthService } from "./auth.service";
import { LoginDto, RegisterDto } from "./auth.type";

export class AuthController {
  constructor(private readonly authService: AuthService) {}

  register = async (
    req: Request<Record<string, never>, Record<string, never>, RegisterDto>,
    res: Response,
  ): Promise<Response> => {
    const result = await this.authService.register(req.body);
    return sendSuccess(res, 201, "Register success", result);
  };

  login = async (
    req: Request<Record<string, never>, Record<string, never>, LoginDto>,
    res: Response,
  ): Promise<Response> => {
    const result = await this.authService.login(req.body);
    return sendSuccess(res, 200, "Login success", result);
  };
}
