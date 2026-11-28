const Task = require("../models/Task");

// Bad input gets 400. Other unexpected errors get 500.
function sendError(res, error) {
  if (error.name === "ValidationError" || error.name === "CastError") {
    return res.status(400).json({ message: error.message });
  }
  if (error.code === 11000) {
    return res.status(409).json({ message: "A record with that value already exists" });
  }
  return res.status(500).json({ message: error.message });
}

// POST /api/tasks
const createTask = async (req, res) => {
  try {
    const task = await Task.create(req.body);
    res.status(201).json(task);
  } catch (error) {
    sendError(res, error);
  }
};

// GET /api/tasks - build filter values one at a time.
const getTasks = async (req, res) => {
  try {
    const filter = {};
    const status = req.query.status;
    const searchText = req.query.search;

    if (status) {
      if (status !== "pending" && status !== "done") {
        return res.status(400).json({ message: "Status must be pending or done" });
      }
      Object.assign(filter, { status: status });
    }

    if (searchText && searchText.trim().length > 0) {
      Object.assign(filter, {
        title: { $regex: searchText.trim(), $options: "i" }
      });
    }

    const sortOptions = req.query.sort === "dueDate" ? { dueDate: 1 } : {};
    const result = await Task.find(filter).sort(sortOptions);
    res.status(200).json(result);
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
