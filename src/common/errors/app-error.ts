import { ApiErrorItem } from "../types/api-response.type";

export class AppError extends Error {
  public readonly statusCode: number;
  public readonly errors?: ApiErrorItem[];

  constructor(statusCode: number, message: string, errors?: ApiErrorItem[]) {
    super(message);
    this.name = "AppError";
    this.statusCode = statusCode;
    this.errors = errors;
  }
}
