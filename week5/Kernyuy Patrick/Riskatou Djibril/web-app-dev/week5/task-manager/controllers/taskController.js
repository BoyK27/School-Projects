const Task = require("../models/Task");

// POST /api/tasks
async function createTask(req, res) {
  try {
    const task = await Task.create(req.body);
    return res.status(201).json(task);
  } catch (err) {
    if (err.name === "ValidationError") {
      return res.status(400).json({ message: err.message });
    }
    return res.status(500).json({ message: err.message });
  }
}

// GET /api/tasks?status=&search=&sort=dueDate
async function getTasks(req, res) {
  try {
    const { status, search, sort } = req.query;
    const queryObj = {};

    if (status) {
      if (status !== "pending" && status !== "done") {
        return res.status(400).json({ message: "Status must be pending or done" });
      }
      queryObj.status = status;
    }

    if (search) {
      queryObj.title = new RegExp(search, "i");
    }

    const sortOption = {};
    if (sort === "dueDate") {
      sortOption.dueDate = 1;
    }

    const tasks = await Task.find(queryObj).sort(sortOption);
    return res.status(200).json(tasks);
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
}

// GET /api/tasks/:id
async function getTask(req, res) {
  try {
    const task = await Task.findById(req.params.id);
    if (!task) {
      return res.status(404).json({ message: "Task not found" });
    }
    return res.status(200).json(task);
  } catch (err) {
    if (err.name === "CastError") {
      return res.status(400).json({ message: "Invalid task ID" });
    }
    return res.status(500).json({ message: err.message });
  }
}

// PUT /api/tasks/:id
async function updateTask(req, res) {
  try {
    const updated = await Task.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true
    });
    if (!updated) {
      return res.status(404).json({ message: "Task not found" });
    }
    return res.status(200).json(updated);
  } catch (err) {
    if (err.name === "ValidationError" || err.name === "CastError") {
      return res.status(400).json({ message: err.message });
    }
    return res.status(500).json({ message: err.message });
  }
}

// DELETE /api/tasks/:id
async function deleteTask(req, res) {
  try {
    const deleted = await Task.findByIdAndDelete(req.params.id);
    if (!deleted) {
      return res.status(404).json({ message: "Task not found" });
    }
    return res.status(200).json({ message: "Task deleted", id: deleted._id });
  } catch (err) {
    if (err.name === "CastError") {
      return res.status(400).json({ message: "Invalid task ID" });
    }
    return res.status(500).json({ message: err.message });
  }
}

module.exports = { createTask, getTasks, getTask, updateTask, deleteTask };
