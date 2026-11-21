const express = require("express");
const router = express.Router();

// In-memory skills data
const skills = [
  { id: 1, name: "HTML", level: "Advanced" },
  { id: 2, name: "CSS", level: "Intermediate" },
  { id: 3, name: "JavaScript", level: "Intermediate" },
  { id: 4, name: "Node.js", level: "Beginner" },
  { id: 5, name: "Express", level: "Beginner" },
  { id: 6, name: "Git", level: "Intermediate" },
];

// GET /skills — returns all skills
router.get("/", (req, res) => {
  res.json(skills);
});

// GET /skills/:id — returns one skill by id
router.get("/:id", (req, res) => {
  const id = Number(req.params.id);
  const skill = skills.find((s) => s.id === id);

  if (!skill) {
    return res.status(404).json({ error: `Skill ${id} not found` });
  }

  res.json(skill);
});

module.exports = { router, skills };
