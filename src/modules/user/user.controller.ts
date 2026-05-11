import { Request, Response } from "express";
import { sendSuccess } from "../../common/utils/api-response";
import { UserService } from "./user.service";
import { CreateUserDto, UpdateUserDto, UserIdParam } from "./user.type";

export class UserController {
  constructor(private readonly userService: UserService) {}

  getUsers = async (_req: Request, res: Response): Promise<Response> => {
    const users = await this.userService.getUsers();
    return sendSuccess(res, 200, "Users retrieved successfully", users);
  };

  getUserById = async (req: Request<UserIdParam>, res: Response): Promise<Response> => {
    const user = await this.userService.getUserById(req.params.id);
    return sendSuccess(res, 200, "User retrieved successfully", user);
  };

  createUser = async (
    req: Request<Record<string, never>, Record<string, never>, CreateUserDto>,
    res: Response,
  ): Promise<Response> => {
    const user = await this.userService.createUser(req.body);
    return sendSuccess(res, 201, "User created successfully", user);
  };

  updateUser = async (
    req: Request<UserIdParam, Record<string, never>, UpdateUserDto>,
    res: Response,
  ): Promise<Response> => {
    const user = await this.userService.updateUser(req.params.id, req.body);
    return sendSuccess(res, 200, "User updated successfully", user);
  };

  deleteUser = async (req: Request<UserIdParam>, res: Response): Promise<Response> => {
    const user = await this.userService.deleteUser(req.params.id);
    return sendSuccess(res, 200, "User deleted successfully", user);
  };
}
