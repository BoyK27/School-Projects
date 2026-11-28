const Task = require("../models/Task");

function handleError(res, err) {
  if (err.name === "ValidationError") {
    return res.status(400).json({ message: err.message });
  } else if (err.name === "CastError") {
    return res.status(400).json({ message: "Invalid task id format" });
  }
  return res.status(500).json({ message: err.message });
}

// POST /api/tasks
exports.createTask = async (req, res) => {
  try {
    const task = await Task.create(req.body);
    res.status(201).json(task);
  } catch (err) {
    handleError(res, err);
  }
};

// GET /api/tasks
exports.getTasks = async (req, res) => {
  try {
    const filter = {};

    if (req.query.status) {
      const allowed = ["pending", "done"];
      if (!allowed.includes(req.query.status)) {
        return res.status(400).json({ message: "Status must be pending or done" });
      }
      filter.status = req.query.status;
    }

    if (req.query.search) {
      filter.title = { $regex: req.query.search, $options: "i" };
    }

    let taskQuery = Task.find(filter);

    if (req.query.sort === "dueDate") {
      taskQuery = taskQuery.sort({ dueDate: 1 });
    }

    const tasks = await taskQuery;
    res.status(200).json(tasks);
  } catch (err) {
    handleError(res, err);
  }
};

// GET /api/tasks/:id
exports.getTask = async (req, res) => {
  try {
    const task = await Task.findById(req.params.id);
    if (!task) {
      return res.status(404).json({ message: "Task not found" });
    }
    res.status(200).json(task);
  } catch (err) {
    handleError(res, err);
  }
};

// PUT /api/tasks/:id
exports.updateTask = async (req, res) => {
  try {
    const task = await Task.findByIdAndUpdate(req.params.id, req.body, {
      returnDocument: "after",
      runValidators: true
    });
    if (!task) {
      return res.status(404).json({ message: "Task not found" });
    }
    res.status(200).json(task);
  } catch (err) {
    handleError(res, err);
  }
};

// DELETE /api/tasks/:id
exports.deleteTask = async (req, res) => {
  try {
    const task = await Task.findByIdAndDelete(req.params.id);
    if (!task) {
      return res.status(404).json({ message: "Task not found" });
    }
    res.status(200).json({ message: "Task deleted", id: task._id });
  } catch (err) {
    handleError(res, err);
  }
};
