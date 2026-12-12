import express from "express";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { errorHandler, notFoundHandler } from "./middleware/errorHandler.js";
import { requestLogger } from "./middleware/logger.js";
import authRoutes from "./routes/authRoutes.js";
import bookRoutes from "./routes/bookRoutes.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const clientDir = path.resolve(__dirname, "../client");

/**
 * Create and configure the CampusBooks Express application.
 */
export function createApp({ enableLogger = true } = {}) {
  const app = express();

  app.use((req, res, next) => {
    const origin = req.headers.origin;
    if (origin && /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(origin)) {
      res.setHeader("Access-Control-Allow-Origin", origin);
      res.setHeader("Vary", "Origin");
    }
    res.setHeader("Access-Control-Allow-Methods", "GET,POST,PUT,PATCH,DELETE,OPTIONS");
    res.setHeader("Access-Control-Allow-Headers", "Content-Type,Authorization");
    if (req.method === "OPTIONS") {
      return res.sendStatus(204);
    }
    return next();
  });

  app.use(express.json());

  if (enableLogger) {
    app.use(requestLogger);
  }

  app.get("/api/health", (_req, res) => {
    res.status(200).json({
      success: true,
      message: "CampusBooks API is healthy"
    });
  });

  app.use("/api/auth", authRoutes);
  app.use("/api/books", bookRoutes);

  // Unknown API paths always respond with JSON 404 before static serving.
  app.use("/api", notFoundHandler);

  app.get("/home.html", (_req, res) => {
    res.sendFile(path.join(clientDir, "index.html"));
  });

  app.use(express.static(clientDir));

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}
