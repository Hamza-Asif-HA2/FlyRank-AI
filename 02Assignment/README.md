# Task API — now backed by SQLite

A small CRUD API for managing tasks. Originally stored tasks in an in-memory
array (Assignment 1); this version stores them in a real SQLite database, so
data survives server restarts.

## Why SQLite

SQLite needs no separate database server — it's a single file (`tasks.db`)
that lives right next to the code. That makes it perfect for a project this
size: zero setup, zero config, and still real SQL underneath. Moving to
Postgres/MySQL later mainly means swapping the driver, not the API.

> **Note on library choice:** the assignment recommends `better-sqlite3`.
> This project instead uses Node's built-in `node:sqlite` module
> (stable in Node 22+, still marked experimental by Node itself). The build
> environment I developed in couldn't compile `better-sqlite3`'s native
> binding (it needs to download Node headers from `nodejs.org`, which was
> blocked). `node:sqlite` uses the same synchronous, prepared-statement query
> style, so swapping to `better-sqlite3` later is a near drop-in change in
> `db.js` if you need the exact package for grading — just replace the
> `require('node:sqlite')` line with `require('better-sqlite3')` and adjust
> the constructor call.

## Where the database file is stored

`tasks.db`, created automatically in the project root the first time the
server runs. It's git-ignored (see `.gitignore`) since it's runtime data, not
source code.

## How to start the project

```bash
npm install
node server.js
```

The server listens on `http://localhost:3000`. On first run it will:

1. Create `tasks.db` if it doesn't exist.
2. Create the `tasks` table if it doesn't exist.
3. Seed 3 example tasks — but only if the table is currently empty.

## Endpoints

| Method | Path         | Description                          |
|--------|--------------|---------------------------------------|
| GET    | `/tasks`     | List every task                        |
| GET    | `/tasks/:id` | Get one task (404 if not found)        |
| POST   | `/tasks`     | Create a task (400 if `title` missing) |
| PUT    | `/tasks/:id` | Update a task's title/done state       |
| DELETE | `/tasks/:id` | Delete a task                          |

Request/response shapes are unchanged from Assignment 1 — only the storage
layer changed.

## Exploring the database manually

Open `tasks.db` with [DB Browser for SQLite](https://sqlitebrowser.org/) and
try:

```sql
SELECT * FROM tasks;
SELECT * FROM tasks WHERE done = 1;
SELECT COUNT(*) FROM tasks;
UPDATE tasks SET done = 1;
DELETE FROM tasks WHERE done = 1;
```

Example query run against this project's actual database
(`SELECT * FROM tasks WHERE done = 1;`):

```json
[{ "id": 3, "title": "Write today's journal entry", "done": 1 }]
```

![Database query screenshot](image1.png)

Changing rows through the SQL viewer and then hitting `GET /tasks` shows the
change immediately — the API always reflects whatever is in the database.

## Project structure

```
task-api/
├── db.js             # Stage 0: creates/opens tasks.db, seeds example rows
├── server.js         # Express app: all CRUD endpoints, wired to SQLite
├── public/           # extra: plain HTML/CSS/JS frontend, served at /app
│   ├── index.html
│   ├── styles.css
│   └── app.js
├── package.json
└── tasks.db          # created automatically on first run (git-ignored)
```

## Extra: a small frontend

Not part of the assignment spec, added for fun. Visit `http://localhost:3000/app`
for a plain HTML/CSS/JS UI (no framework, no build step) to view, add, check
off, and delete tasks — a ledger/receipt-styled card that calls the same
`/tasks` endpoints above. It's mounted under `/app` specifically so it never
touches the required `/`, `/api/hello`, or `/tasks` routes.
