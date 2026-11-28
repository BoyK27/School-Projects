# MVC Architecture Summary — Njuanke Mabelle

## Project Files and Layers

- **`models/Task.js` (Model):** Defines the Mongoose schema and validation rules for tasks (`title`, `description`, `status`, `dueDate`, and `timestamps`) and saves or fetches data from MongoDB.
- **`controllers/taskController.js` (Controller):** Handles all CRUD operations as well as status filtering, case-insensitive title search, and due date sorting. It chooses the proper status codes (`200`, `201`, `400`, `404`, `500`) and sends JSON responses.
- **`routes/taskRoutes.js` (Router):** Connects each HTTP method and endpoint path to the corresponding controller function.
- **`config/db.js` (Configuration):** Establishes the connection to MongoDB using `MONGO_URI` from `.env`.
- **`server.js` (Entry Point):** Loads `.env`, enables `express.json()`, mounts `/api/tasks`, handles unknown routes with a 404 JSON response, and starts the server after connecting to the database.
- **`.env`, `.env.example`, `.gitignore`:** Keeps database credentials private and provides an example template for setup.
- **View:** The JSON output sent by the controller, displayed by Postman or a frontend app.

## How a Request Travels Through the App

When a client sends `DELETE /api/tasks/6730a1f2c4e8b2a9d1f0e123`, `server.js` passes `/api/tasks` requests to `routes/taskRoutes.js`. The route matches `DELETE /:id` and calls `deleteTask` in `controllers/taskController.js`. The controller asks `models/Task.js` to run `Task.findByIdAndDelete(req.params.id)` on MongoDB. If the task is found and removed, the controller responds with status `200` and a JSON confirmation message; if not found, it returns `404`.
