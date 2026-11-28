# MVC Explanation — Fouda George's

## File Breakdown by MVC Layer

| File | MVC Layer / Role | Responsibility |
| --- | --- | --- |
| `models/Task.js` | Model | Defines the Task schema, validation rules (`required`, `trim`, `enum`), and MongoDB interface. |
| `controllers/taskController.js` | Controller | Processes requests, builds filters/search/sort queries, handles errors, and returns JSON. |
| `routes/taskRoutes.js` | Router (Thin Layer) | Connects URLs (`/`, `/:id`) and HTTP methods to controller functions. |
| `config/db.js` | Config | Connects Express to MongoDB using `MONGO_URI`. |
| `server.js` | App Setup | Loads `.env`, adds JSON middleware, mounts `/api/tasks`, handles 404s, starts the server. |
| `.env` / `.env.example` | Config | Stores secrets locally without committing them to GitHub. |
| JSON Response | View | Displays the task data to Postman or a React frontend. |

## How a Request Moves Through the Layers

Suppose a client sends `PUT /api/tasks/6730a1f2c4e8b2a9d1f0e123` with `{ "status": "done" }`. First, `server.js` parses the JSON body and sends `/api/tasks` traffic to `routes/taskRoutes.js`. Next, the router matches `PUT /:id` and calls `taskController.updateTask`. The controller asks `models/Task.js` to run `findByIdAndUpdate` with `runValidators: true` and `returnDocument: "after"`. The model checks that `"done"` is allowed, updates MongoDB, and returns the updated task so the controller can send a `200` JSON response to the client.
