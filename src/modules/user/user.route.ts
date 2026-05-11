import { UserRole } from "@prisma/client";
import { Router } from "express";
import { authenticate, authorize, authorizeSelfOrRoles } from "../../common/middleware/auth.middleware";
import { validateRequest } from "../../common/middleware/validate-request.middleware";
import { UserController } from "./user.controller";
import { UserRepository } from "./user.repository";
import { UserService } from "./user.service";
import { createUserBodySchema, updateUserBodySchema, userIdParamSchema } from "./user.validation";

export const userRouter = Router();

const userRepository = new UserRepository();
const userService = new UserService(userRepository);
const userController = new UserController(userService);

userRouter.use(authenticate);

userRouter.get("/", authorize(UserRole.ADMIN, UserRole.STAFF), userController.getUsers);
userRouter.get(
  "/:id",
  validateRequest({ params: userIdParamSchema }),
  authorizeSelfOrRoles("id", UserRole.ADMIN, UserRole.STAFF),
  userController.getUserById,
);
userRouter.post(
  "/",
  authorize(UserRole.ADMIN),
  validateRequest({ body: createUserBodySchema }),
  userController.createUser,
);
userRouter.patch(
  "/:id",
  validateRequest({ params: userIdParamSchema, body: updateUserBodySchema }),
  authorizeSelfOrRoles("id", UserRole.ADMIN),
  userController.updateUser,
);
userRouter.delete(
  "/:id",
  validateRequest({ params: userIdParamSchema }),
  authorize(UserRole.ADMIN),
  userController.deleteUser,
);
