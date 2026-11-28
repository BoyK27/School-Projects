const express = require("express");
const router = express.Router();

router.get("/", (req, res) => {
  res.json({
    name: "Riskatou Djibrilla",
    course: "B-Tech Web Application Development",
    bio: "learning to build full-stack web applications with Node.js and Express.",
  });
});

module.exports = router;
