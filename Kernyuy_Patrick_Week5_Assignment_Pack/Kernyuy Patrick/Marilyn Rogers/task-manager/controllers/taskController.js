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

// GET /api/tasks - keep query creation and sorting as separate steps.
const getTasks = async (req, res) => {
  try {
    const status = req.query.status;
    const search = req.query.search;
    const sort = req.query.sort;

    if (status && status !== "done" && status !== "pending") {
      return res.status(400).json({ message: "Status must be pending or done" });
    }

    const filter = {};
    if (status !== undefined) filter.status = status;
    if (search !== undefined && search.trim() !== "") {
      filter.title = { $regex: search.trim(), $options: "i" };
    }

    const sortBy = {};
    if (sort === "dueDate") sortBy.dueDate = 1;

    const tasks = await Task.find(filter).sort(sortBy);
    return res.status(200).json(tasks);
  } catch (error) {
    return sendError(res, error);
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
