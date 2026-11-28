# Week 5 Task Manager Extension

Student: Riskatou Djibril

This project completes the Lab 5 Task Manager and the Week 5 assignment. It uses Express, MongoDB, Mongoose and MVC folders.

## Assignment features
1. `GET /api/tasks?status=done` or `status=pending` filters by status.
2. `GET /api/tasks?search=report` searches titles without case sensitivity.
3. `GET /api/tasks?sort=dueDate` sorts earliest due date first.
4. These options can be combined in one request.
5. A title made only of spaces is rejected with HTTP 400 by the schema's `trim` and `required` rules.
6. An unknown status filter is rejected with HTTP 400.
7. `MVC.md` lists the files, layers and request flow.
8. `.env` is ignored and `.env.example` is included.

## Folder structure
```text
task-manager/
  config/db.js
  controllers/taskController.js
  models/Task.js
  routes/taskRoutes.js
  .env
  .env.example
  .gitignore
  package.json
  server.js
  MVC.md
  README.md
  Week5.postman_collection.json
```

## Setup
1. Start your local MongoDB service, or create an Atlas database.
2. Open this folder in a terminal.
3. Run `npm install`.
4. Check `.env`. The included URI is for local MongoDB. For Atlas, paste your own URI into `.env` and include the database name `taskmanager`.
5. Run `npm run dev`.
6. Open `http://localhost:3000` or import `Week5.postman_collection.json` into Postman.

## Main API routes
| Method | URL | Purpose |
|---|---|---|
| POST | `/api/tasks` | Create a task |
| GET | `/api/tasks` | List tasks, with optional filters |
| GET | `/api/tasks/:id` | Find one task |
| PUT | `/api/tasks/:id` | Update a task |
| DELETE | `/api/tasks/:id` | Delete a task |

## Query examples
```text
GET /api/tasks?status=done
GET /api/tasks?search=report
GET /api/tasks?sort=dueDate
GET /api/tasks?status=pending&search=lab&sort=dueDate
```

## Testing
Import `Week5.postman_collection.json`. Create a task first; the collection saves its `_id` as `taskId` for the get-one, update and delete requests. The collection also includes a blank-title test and an unknown-status test.

Do not upload `.env` to GitHub. Commit `.env.example` instead.
