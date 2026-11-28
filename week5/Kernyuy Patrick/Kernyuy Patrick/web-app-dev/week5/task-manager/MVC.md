# MVC Explanation — Kernyuy Patrick

## Files in This Project and Their Layers

- **`models/Task.js` (Model):** Defines the structure and validation rules of a Task (required trimmed title, description, status limited to `pending` or `done`, dueDate, and timestamps) and talks to MongoDB.
- **`controllers/taskController.js` (Controller):** Holds the five CRUD functions plus filtering, searching, and sorting logic. It reads request data, calls the Task model, handles errors, and sends JSON responses.
- **`routes/taskRoutes.js` (Routes):** Maps HTTP methods and paths (`/` and `/:id`) to controller functions.
- **`config/db.js` (Config):** Connects to MongoDB using `process.env.MONGO_URI`.
- **`server.js` (App Entry Point):** Loads `.env`, sets up Express and `express.json()`, mounts `/api/tasks`, handles unknown routes with 404, and starts the server after connecting to the database.
- **`.env`, `.env.example`, `.gitignore` (Configuration):** Protects secret database credentials while showing teammates what variables to configure.
- **View:** The JSON responses returned by the controller serve as the View data for Postman or a future React frontend.

## How a Request Flows Through MVC

When a user sends `GET /api/tasks?status=pending&search=lab&sort=dueDate`, `server.js` routes `/api/tasks` to `routes/taskRoutes.js`. The router calls `getTasks` in `controllers/taskController.js`. The controller builds a filter object from `req.query`, calls `Task.find(filter).sort({ dueDate: 1 })` on `models/Task.js`, and MongoDB returns the matching tasks. Finally, the controller sends the JSON list back with status `200`.
