import "dotenv/config";
import express   from "express";
import cors      from "cors";
import path      from "path";
import { fileURLToPath } from "url";
import connectDB  from "./config/db.js";
import userRoute  from "./routes/userRoute.js";
import noteRoute  from "./routes/noteRoute.js";

// __dirname equivalent for ESM
const __filename = fileURLToPath(import.meta.url);
const __dirname  = path.dirname(__filename);

const app  = express();
const PORT = process.env.PORT || 5000;

connectDB();

app.use(cors());
app.use(express.json());

// Logger
app.use((req, _res, next) => {
  console.log(`[${new Date().toISOString()}] ${req.method} ${req.originalUrl}`);
  next();
});

// API routes
app.use("/api/auth",  userRoute);
app.use("/api/notes", noteRoute);

// Serve client
const clientPath = path.join(__dirname, "../client");
app.use(express.static(clientPath));

// SPA fallback
app.get(/^(?!\/api).*/, (_req, res) => {
  res.sendFile(path.join(clientPath, "index.html"));
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({ error: `${req.method} ${req.originalUrl} not found` });
});

// Error handler
app.use((err, _req, res, _next) => {
  console.error(err.stack);
  res.status(err.status || 500).json({ error: err.message || "Server error" });
});

app.listen(PORT, () =>
  console.log(`Server running → http://localhost:${PORT}`)
);
