import express, { Application } from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import helmet from "helmet";
import dotenv from "dotenv";
import morgan from "morgan";
import path from "path";
import { fileURLToPath } from "url";
import { errorHandler, notFoundHandler } from "./middlewares/error.middleware.js";
import { CORS } from "./config/cors.js";
import { ENV, validateEnv } from "./config/env.js";
import router from "./routes/index.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

try {
  dotenv.config();
  if (validateEnv()) {
    console.log("Environment variables validated successfully.");
  }
} catch (error) {
  console.error("Error loading .env file", error);
}

const app: Application = express();

app.use(helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      scriptSrc: ["'self'", "'unsafe-inline'"],
      styleSrc: ["'self'", "'unsafe-inline'", "https://fonts.googleapis.com"],
      fontSrc: ["'self'", "https://fonts.gstatic.com"],
      imgSrc: ["'self'", "data:", "blob:", "https://cdn.jsdelivr.net"],
      connectSrc: ["'self'", "https://cdn.jsdelivr.net"],
    },
  },
}));
app.use(cors(CORS));

// Serve static files - in production serve the built frontend
if (ENV.NODE_ENV === "production") {
  const staticPath = path.join(__dirname, "../");
  app.use(express.static(staticPath));
} else {
  app.use(express.static("public"));
}

app.use(cookieParser());

app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ extended: true, limit: "10mb" }));

app.use(morgan(ENV.NODE_ENV === "production" ? "combined" : "dev"));

app.use('/api', router);

// In production, serve the SPA for non-API routes
if (ENV.NODE_ENV === "production") {
  app.get("/{*splat}", (req, res) => {
    res.sendFile(path.join(__dirname, "../index.html"));
  });
}

app.use(notFoundHandler);

app.use(errorHandler);

// Start server
const startServer = () => {
  const server = app.listen(ENV.PORT, () => {
    console.log(`Server running in ${ENV.NODE_ENV} mode`);
    console.log(`Listening on port: ${ENV.PORT}`);
    
    // Start auto-ping in production to keep Render service alive
    if (ENV.NODE_ENV === "production" && ENV.CLIENT_URL) {
      // Use the Render service URL for self-ping
      const serviceUrl = process.env.RENDER_EXTERNAL_URL || ENV.CLIENT_URL;
    }
  });

  return server;
};

startServer();

export default app;
