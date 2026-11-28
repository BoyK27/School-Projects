const Task = require("../models/Task");

function sendError(res, error) {
  if (error.name === "ValidationError" || error.name === "CastError") {
    return res.status(400).json({ message: error.message });
  }
  return res.status(500).json({ message: error.message });
}

// POST /api/tasks
const createTask = async (req, res) => {
  try {
    const newTask = new Task(req.body);
    const savedTask = await newTask.save();
    res.status(201).json(savedTask);
  } catch (error) {
    sendError(res, error);
  }
};

// GET /api/tasks
const getTasks = async (req, res) => {
  try {
    const { status, search, sort } = req.query;
    const criteria = {};

    if (status) {
      if (!["pending", "done"].includes(status)) {
        return res.status(400).json({ message: "Status must be pending or done" });
      }
      criteria.status = status;
    }

    if (search) {
      criteria.title = { $regex: search, $options: "i" };
    }

    let query = Task.find(criteria);
    if (sort === "dueDate") {
      query = query.sort("dueDate");
    }

    const tasks = await query;
    res.status(200).json(tasks);
  } catch (error) {
    sendError(res, error);
  }
};

// GET /api/tasks/:id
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

// PUT /api/tasks/:id
const updateTask = async (req, res) => {
  try {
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

// DELETE /api/tasks/:id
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
