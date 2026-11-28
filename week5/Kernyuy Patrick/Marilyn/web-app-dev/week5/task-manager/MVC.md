# Understanding MVC in My Task Manager — Marilyn

## Where Every File Belongs

- **`models/Task.js` (Model):** Holds the data blueprint (schema) and validation rules for every task stored in MongoDB.
- **`controllers/taskController.js` (Controller):** Contains the request handler functions for creating, reading, filtering, searching, sorting, updating, and deleting tasks.
- **`routes/taskRoutes.js` (Routes):** Maps URL endpoints (`/api/tasks` and `/api/tasks/:id`) to the right controller functions.
- **`config/db.js` (Database Config):** Connects the app to MongoDB using `MONGO_URI` from `.env`.
- **`server.js` (Server Entry Point):** Loads environment variables, sets up JSON parsing, mounts the routes, adds a 404 handler, and starts the server after connecting to MongoDB.
- **`.env`, `.env.example`, `.gitignore`:** Keeps the database connection string secret and out of GitHub.
- **View:** The JSON data sent back in `res.json(...)`, which Postman or a React frontend displays.

## Request Flow

```
Client (Postman) -> server.js -> routes/taskRoutes.js -> controllers/taskController.js -> models/Task.js -> MongoDB
```

When a client sends a request like `GET /api/tasks?status=done&sort=dueDate`, `server.js` passes it to `taskRoutes.js`, which calls `getTasks` in `taskController.js`. The controller reads the query options, asks the `Task` model to find and sort matching records in MongoDB, and sends the resulting JSON array back to the client with status `200`.
