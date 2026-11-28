# MVC Architecture Overview — Riskatou Djibril

## Project Structure by Layer

1. **Model (`models/Task.js`)**
   - Describes what a task document looks like in MongoDB (`title`, `description`, `status`, `dueDate`, `createdAt`, `updatedAt`).
   - Enforces rules such as trimming whitespace on `title`, rejecting blank titles, and allowing only `pending` or `done` for `status`.

2. **Controller (`controllers/taskController.js`)**
   - Receives HTTP requests from routes and decides what action to take.
   - Handles creating, reading, updating, deleting, filtering by status, case-insensitive title search, and sorting by `dueDate`.
   - Returns proper HTTP status codes (`200`, `201`, `400`, `404`, `500`).

3. **Routes (`routes/taskRoutes.js`)**
   - A thin layer that links each HTTP method and URL to the right controller function.

4. **Database Config & Entry Point (`config/db.js`, `server.js`, `.env`, `.env.example`, `.gitignore`)**
   - `config/db.js` connects to MongoDB using `MONGO_URI` from `.env`.
   - `server.js` configures Express, mounts `/api/tasks`, and starts listening only after the database connects.

5. **View (JSON Response)**
   - In this backend API, the View layer is represented by the JSON output sent back to Postman or a frontend application.

## Request Lifecycle Example

1. A client sends `POST /api/tasks` with `{ "title": "Submit Lab 5" }`.
2. `server.js` parses the JSON body and sends the request to `routes/taskRoutes.js`.
3. `taskRoutes.js` directs `POST /` to `createTask` in `controllers/taskController.js`.
4. `createTask` calls `Task.create(req.body)` in `models/Task.js`, which validates the title and saves the document to MongoDB.
5. MongoDB returns the saved task, and the controller replies with status `201` and the JSON task.
