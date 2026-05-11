import { Router } from "express";
import { sendSuccess } from "../../common/utils/api-response";

export const healthRouter = Router();

healthRouter.get("/", (_req, res) => {
  return sendSuccess(res, 200, "Service is healthy", {
    status: "ok",
    timestamp: new Date().toISOString(),
  });
});
