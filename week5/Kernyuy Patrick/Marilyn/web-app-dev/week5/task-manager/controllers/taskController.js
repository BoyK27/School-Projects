const Task = require("../models/Task");

// Helper to send the right HTTP error code
function sendError(res, error) {
  if (error.name === "ValidationError" || error.name === "CastError") {
    return res.status(400).json({ message: error.message });
  }
  res.status(500).json({ message: error.message });
}

// Create a new task
const createTask = async (req, res) => {
  try {
    if (typeof req.body.title === "string" && req.body.title.trim() === "") {
      return res.status(400).json({ message: "Title cannot be empty spaces" });
    }
    const task = await Task.create(req.body);
    res.status(201).json(task);
  } catch (error) {
    sendError(res, error);
  }
};

// Get all tasks with optional status filter, title search, and dueDate sort
const getTasks = async (req, res) => {
  try {
    const filters = {};

    // 1. Filter by status
    if (req.query.status) {
      if (req.query.status !== "pending" && req.query.status !== "done") {
        return res.status(400).json({ message: "Status must be pending or done" });
      }
      filters.status = req.query.status;
    }

    // 2. Search by title (case-insensitive)
    if (req.query.search) {
      filters.title = { $regex: req.query.search, $options: "i" };
    }

    // 3. Sort by dueDate (earliest first)
    let tasks;
    if (req.query.sort === "dueDate") {
      tasks = await Task.find(filters).sort({ dueDate: 1 });
    } else {
      tasks = await Task.find(filters);
    }

    res.status(200).json(tasks);
  } catch (error) {
    sendError(res, error);
  }
};

// Get one task by ID
const getTask = async (req, res) => {
  try {
    const task = await Task.findById(req.params.id);
    if (!task) {
      return res.status(404).json({ message: "Task not found" });
    }
    res.status(200).json(task);
  } catch (error) {
    sendError(res, error);
  }
};

// Update a task by ID
const updateTask = async (req, res) => {
  try {
    if (typeof req.body.title === "string" && req.body.title.trim() === "") {
      return res.status(400).json({ message: "Title cannot be empty spaces" });
    }
    const task = await Task.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true
    });
    if (!task) {
      return res.status(404).json({ message: "Task not found" });
    }
    res.status(200).json(task);
  } catch (error) {
    sendError(res, error);
  }
};

// Delete a task by ID
const deleteTask = async (req, res) => {
  try {
    const task = await Task.findByIdAndDelete(req.params.id);
    if (!task) {
      return res.status(404).json({ message: "Task not found" });
    }
    res.status(200).json({ message: "Task deleted", id: task._id });
  } catch (error) {
    sendError(res, error);
  }
};

module.exports = { createTask, getTasks, getTask, updateTask, deleteTask };
