import "dotenv/config";
import cors from "cors";
import express from "express";
import helmet from "helmet";
import morgan from "morgan";
import { env } from "./config/env";
import { errorHandlerMiddleware } from "./common/middleware/error-handler.middleware";
import { notFoundMiddleware } from "./common/middleware/not-found.middleware";
import { apiRouter } from "./modules";

const app = express();

app.use(helmet());
app.use(
  cors({
    origin: env.CORS_ORIGIN === "*" ? true : env.CORS_ORIGIN,
  }),
);
app.use(morgan("dev"));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use("/api/v1", apiRouter);

app.use(notFoundMiddleware);
app.use(errorHandlerMiddleware);

export { app };
