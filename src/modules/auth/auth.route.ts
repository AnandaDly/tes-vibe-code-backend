import { Router } from "express";
import { validateRequest } from "../../common/middleware/validate-request.middleware";
import { AuthController } from "./auth.controller";
import { AuthRepository } from "./auth.repository";
import { AuthService } from "./auth.service";
import { loginBodySchema, registerBodySchema } from "./auth.validation";

export const authRouter = Router();

const authRepository = new AuthRepository();
const authService = new AuthService(authRepository);
const authController = new AuthController(authService);

authRouter.post("/register", validateRequest({ body: registerBodySchema }), authController.register);
authRouter.post("/login", validateRequest({ body: loginBodySchema }), authController.login);
