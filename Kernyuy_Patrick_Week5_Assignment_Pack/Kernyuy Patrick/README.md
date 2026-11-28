# Week 5 MVC, MongoDB and Mongoose - Assignment Pack

This folder contains five separately named student copies. Each copy contains the three practical projects from the supplied Week 5 notes:

1. `lab5a-mvc-todo` - MVC Todo app (pages 22-25).
2. `lab5b-mongo-intro` - MongoDB connection and Student model exercise (pages 26-28).
3. `task-manager` - main Task Manager backend (pages 29-36) extended to satisfy the assignment (pages 37-38).

## Student copies
- `01 - Kernyuy Patrick`
- `02 - Riskatou Djibril`
- `03 - Fouda George's`
- `04 - Marilyn`
- `05 - Njuanke Mabelle`

The five Task Manager controllers use slightly different beginner-friendly ways to build the same filter/search/sort query. All versions keep the required API behavior and MVC folder structure.

## How to start
Each student folder has its own README. To run the main API, enter that student's `task-manager` folder and run:

```bash
npm install
npm run dev
```

The included `.env` uses a local MongoDB database. Start MongoDB first. For MongoDB Atlas, replace the URI in `.env` with your own connection string. Never commit `.env`; `.gitignore` excludes it. The `.env.example` file is safe to commit.

To run Lab 5B, enter `lab5b-mongo-intro` and run `npm install`, then `node test-connection.js` and `node add-students.js`.

To run Lab 5A, open `lab5a-mvc-todo/index.html` using VS Code Live Server.

## Assignment requirements included
- Five CRUD endpoints.
- Filter by `pending` or `done` status.
- Case-insensitive contains search on the title.
- Earliest-due-date sorting.
- Combined filter + search + sort.
- HTTP 400 for whitespace-only titles and unknown status filters.
- `MVC.md` with every main project file, its responsibility and the request flow.
- `.env`, `.env.example` and `.gitignore`.
- A Postman collection with CRUD and assignment tests.

## Notes
- This pack does not include installed `node_modules`; run `npm install` in each Node project.
- The supplied notes describe the MySQL entity as an optional +3 bonus. The required MongoDB assignment is completed; the optional MySQL bonus is not included in these copies.
- The EJS example in the notes is marked as reference-only and is not needed for the course labs. The JSON API follows the course's stated approach where a future React frontend acts as the View.
