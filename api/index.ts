import express, { Application } from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import helmet from "helmet";
import dotenv from "dotenv";
import morgan from "morgan";
import { errorHandler, notFoundHandler } from "../server/middlewares/error.middleware.js";
import { CORS } from "../server/config/cors.js";
import { ENV, validateEnv } from "../server/config/env.js";
import router from "../server/routes/index.js";

dotenv.config();

const app: Application = express();

app.use(helmet());
app.use(cors(CORS));

app.use(express.static("public"));
app.use(cookieParser());

app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ extended: true, limit: "10mb" }));

app.use(morgan(ENV.NODE_ENV === "production" ? "combined" : "dev"));

// Mount routes at /api
app.use("/api", router);

app.use(notFoundHandler);
app.use(errorHandler);

export default app;
