const express = require("express");
const cors = require("cors");

const aboutRoutes = require("./routes/aboutRoutes");
const { router: skillRoutes, skills } = require("./routes/skillRoutes");
const contactRoutes = require("./routes/contactRoutes");

const app = express();
const PORT = 3000;

// ── Middleware ────────────────────────────────────────────────────────────────

// Allow requests from Live Server (port 5500) and any other origin during dev
app.use(cors());

// Parse incoming JSON bodies
app.use(express.json());

// Serve static files from the public folder
app.use(express.static("public"));

// Logging middleware — prints method, URL and time for every request
app.use((req, res, next) => {
  const time = new Date().toISOString();
  console.log(`[${time}] ${req.method} ${req.originalUrl}`);
  next();
});

// ── Routes ────────────────────────────────────────────────────────────────────

app.use("/about", aboutRoutes);
app.use("/skills", skillRoutes);
app.use("/contact", contactRoutes);

// GET /search?q= — search skills by name (case-insensitive)
// Handled inline here because the endpoint is /search, separate from /skills
app.get("/search", (req, res) => {
  const q = req.query.q;

  if (!q) {
    return res.status(400).json({ error: "Query parameter 'q' is required" });
  }

  const results = skills.filter((skill) =>
    skill.name.toLowerCase().includes(q.toLowerCase())
  );

  res.json(results);
});

// ── 404 handler (must come after all routes) ──────────────────────────────────

app.use((req, res) => {
  res.status(404).json({ error: `Route ${req.method} ${req.originalUrl} not found` });
});

// ── Error-handling middleware (always last, 4 params) ─────────────────────────

app.use((err, req, res, next) => {
  console.error(err.message);
  res.status(err.status || 500).json({ error: err.message || "Something went wrong" });
});

// ── Start server ──────────────────────────────────────────────────────────────

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
