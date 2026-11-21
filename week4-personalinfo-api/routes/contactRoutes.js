const express = require("express");
const router = express.Router();

// In-memory store for contact messages
const messages = [];

// POST /contact — save a contact message
router.post("/", (req, res) => {
  const { name, email, message } = req.body;

  if (!name || !email || !message) {
    return res
      .status(400)
      .json({ error: "All fields are required: name, email, message" });
  }

  const entry = { id: messages.length + 1, name, email, message };
  messages.push(entry);

  res.status(201).json({ message: "Message received!", data: entry });
});

// GET /contact — read saved messages (bonus: protected by API key)
router.get("/", (req, res) => {
  const apiKey = req.headers["x-api-key"];
  const validKey = process.env.API_KEY || "secret123";

  if (!apiKey || apiKey !== validKey) {
    return res.status(401).json({ error: "Unauthorized: invalid API key" });
  }

  res.json(messages);
});

module.exports = router;
