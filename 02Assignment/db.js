// db.js
// Stage 0 — Create your database
//
// Sets up the SQLite database file and the `tasks` table.
// On first run (empty table) it seeds 3 example tasks.

const { DatabaseSync } = require('node:sqlite');
const path = require('path');

const DB_PATH = path.join(__dirname, 'tasks.db');
const db = new DatabaseSync(DB_PATH);

// A busy timeout makes SQLite retry for a bit instead of failing instantly
// with "database is locked" the moment something else (antivirus, a DB
// viewer left open, etc.) briefly touches the file. Note: WAL mode is
// intentionally NOT used here — it requires a memory-mapped shared file
// (tasks.db-shm) that reliably fails to initialize on OneDrive-synced
// folders on Windows, which causes "database is locked" immediately
// rather than fixing it.
db.exec('PRAGMA busy_timeout = 5000;');

// Create the table if it doesn't already exist.
db.exec(`
  CREATE TABLE IF NOT EXISTS tasks (
    id    INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT NOT NULL,
    done  BOOLEAN NOT NULL DEFAULT 0
  )
`);

// Seed 3 example tasks, but only if the table is currently empty.
// This keeps restarts from re-inserting the examples every time.
const countRow = db.prepare('SELECT COUNT(*) AS count FROM tasks').get();

if (countRow.count === 0) {
  const insert = db.prepare('INSERT INTO tasks (title, done) VALUES (?, ?)');
  insert.run('Buy milk', 0);
  insert.run('Read a chapter of a book', 0);
  insert.run('Write today\'s journal entry', 1);
  console.log('Seeded 3 example tasks into tasks.db');
}

module.exports = db;
