import express, { Application } from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import helmet from "helmet";
import dotenv from "dotenv";
import morgan from "morgan";
import { errorHandler, notFoundHandler } from "../server/middlewares/error.middleware";
import { CORS } from "../server/config/cors";
import { ENV, validateEnv } from "../server/config/env";
import router from "../server/routes";

try {
  dotenv.config();
  if (validateEnv()) {
    console.log("Environment variables validated successfully.");
  }
} catch (error) {
  console.error("Error loading .env file", error);
}

const app: Application = express();

app.use(helmet());
app.use(cors(CORS));

app.use(express.static("public"));
app.use(cookieParser());

app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ extended: true, limit: "10mb" }));

app.use(morgan(ENV.NODE_ENV === "production" ? "combined" : "dev"));

app.use(router);

app.use(notFoundHandler);

app.use(errorHandler);

export default app;
