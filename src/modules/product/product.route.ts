import { Router } from "express";
import { sendSuccess } from "../../common/utils/api-response";

export const productRouter = Router();

productRouter.get("/", (_req, res) => {
  return sendSuccess(res, 200, "Product module is ready", []);
});
