import { Router } from "express";
import { authRouter } from "./auth/auth.route";
import { healthRouter } from "./health/health.route";
import { productRouter } from "./product/product.route";
import { saleRouter } from "./sale/sale.route";
import { userRouter } from "./user/user.route";

export const apiRouter = Router();

apiRouter.use("/health", healthRouter);
apiRouter.use("/auth", authRouter);
apiRouter.use("/users", userRouter);
apiRouter.use("/products", productRouter);
apiRouter.use("/sales", saleRouter);
