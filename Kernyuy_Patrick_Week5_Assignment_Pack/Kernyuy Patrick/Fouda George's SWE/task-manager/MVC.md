# MVC Explanation - Fouda George's

This Task Manager follows MVC: the Task model protects the data, the controller performs the work, and routes only connect paths to functions.

## File list and responsibility

| File | Layer / purpose |
|---|---|
| `server.js` | Application entry point: loads environment settings, middleware and routes, then starts the server after MongoDB connects. |
| `config/db.js` | Database configuration: opens the MongoDB connection. |
| `models/Task.js` | **Model:** defines task fields and rules. The title is required and trimmed; status can only be `pending` or `done`; timestamps are automatic. |
| `controllers/taskController.js` | **Controller:** contains create, list, read-one, update and delete functions. It also applies status filtering, title search and due-date sorting. |
| `routes/taskRoutes.js` | Route layer: maps HTTP methods and URLs to controller functions. It does not contain database logic. |
| `.env` | Local environment settings such as `PORT` and `MONGO_URI`; this file is ignored by Git. |
| `.env.example` | Safe example showing which environment variables must be created. |
| `.gitignore` | Prevents `node_modules` and `.env` from being pushed to GitHub. |
| `package.json` | Lists the project dependencies and start commands. |
| `Week5.postman_collection.json` | Requests used to test the endpoints. |
| `README.md` | Setup and run instructions. |
| `MVC.md` | This explanation of the project structure and request flow. |

## How a request travels through MVC

A client sends a request such as `GET /api/tasks?status=pending&search=lab&sort=dueDate`. The route file matches the URL and calls `getTasks` in the controller. The controller checks the query values, builds a MongoDB filter and asks the Task model to find matching documents. Mongoose applies the schema and communicates with MongoDB. The controller receives the result and sends a JSON response. In this course's API setup, the JSON response is the data the frontend (the View) can display; a separate EJS or React screen is not required in this backend folder.
