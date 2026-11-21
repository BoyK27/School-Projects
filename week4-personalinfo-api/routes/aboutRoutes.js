const express = require("express");
const router = express.Router();

router.get("/", (req, res) => {
  res.json({
    name: "Glaine",
    course: "B-Tech Web Application Development",
    bio: "A passionate developer learning to build full-stack web applications with Node.js and Express.",
    location: "Cameroon",
  });
});

module.exports = router;
