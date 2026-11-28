require("dotenv").config();
const express = require("express");
const connectDB = require("./config/db");
const taskRoutes = require("./routes/taskRoutes");

const app = express();
app.use(express.json());

app.get("/", function (req, res) {
  res.json({ message: "Task Manager API is running" });
});

app.use("/api/tasks", taskRoutes);

app.use(function (req, res) {
  res.status(404).json({ message: "Route not found" });
});

const PORT = process.env.PORT || 3000;
connectDB().then(function () {
  app.listen(PORT, function () {
    console.log("Server listening on http://localhost:" + PORT);
  });
});
