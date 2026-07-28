const express = require('express');
const path = require('path');
const db = require('./db');

const app = express();
const PORT = 3000;

app.use(express.json());

// Frontend (extra, for fun) — plain HTML/CSS/JS, no framework.
// Mounted at /app so it never touches the existing / and /api/hello
// endpoints or the /tasks API contract from Assignment 1.
app.use('/app', express.static(path.join(__dirname, 'public')));

app.get('/', (req, res) => {
  res.json({ status: 'ok', message: 'Server is running' });
});

app.get('/api/hello', (req, res) => {
  res.json({ message: 'Hello, world!', timestamp: new Date().toISOString() });
});

// ---- Stage 1: Read from the database ----

// GET /tasks -> every task
app.get('/tasks', (req, res) => {
  const rows = db.prepare('SELECT * FROM tasks').all();
  const tasks = rows.map((row) => ({
    id: row.id,
    title: row.title,
    done: Boolean(row.done),
  }));
  res.json(tasks);
});

// GET /tasks/:id -> one task, 404 if it doesn't exist
app.get('/tasks/:id', (req, res) => {
  const id = Number(req.params.id);
  const row = db.prepare('SELECT * FROM tasks WHERE id = ?').get(id);

  if (!row) {
    return res.status(404).json({ error: 'Task not found' });
  }

  res.json({ id: row.id, title: row.title, done: Boolean(row.done) });
});

// ---- Stage 2: Create new tasks ----

// POST /tasks -> insert a new task
app.post('/tasks', (req, res) => {
  const { title } = req.body || {};

  if (!title || typeof title !== 'string' || title.trim() === '') {
    return res.status(400).json({ error: 'Title is required' });
  }

  const insert = db.prepare('INSERT INTO tasks (title, done) VALUES (?, 0)');
  const result = insert.run(title);

  const newTask = db
    .prepare('SELECT * FROM tasks WHERE id = ?')
    .get(Number(result.lastInsertRowid));

  res.status(201).json({
    id: newTask.id,
    title: newTask.title,
    done: Boolean(newTask.done),
  });
});

// ---- Stage 3: Update and delete ----

// PUT /tasks/:id -> update a task's title and/or done state
app.put('/tasks/:id', (req, res) => {
  const id = Number(req.params.id);
  const existing = db.prepare('SELECT * FROM tasks WHERE id = ?').get(id);

  if (!existing) {
    return res.status(404).json({ error: 'Task not found' });
  }

  const { title, done } = req.body || {};

  if (title !== undefined && (typeof title !== 'string' || title.trim() === '')) {
    return res.status(400).json({ error: 'Title is required' });
  }

  const newTitle = title !== undefined ? title : existing.title;
  const newDone = done !== undefined ? (done ? 1 : 0) : existing.done;

  db.prepare('UPDATE tasks SET title = ?, done = ? WHERE id = ?').run(
    newTitle,
    newDone,
    id
  );

  const updated = db.prepare('SELECT * FROM tasks WHERE id = ?').get(id);
  res.json({ id: updated.id, title: updated.title, done: Boolean(updated.done) });
});

// DELETE /tasks/:id -> remove a task
app.delete('/tasks/:id', (req, res) => {
  const id = Number(req.params.id);
  const existing = db.prepare('SELECT * FROM tasks WHERE id = ?').get(id);

  if (!existing) {
    return res.status(404).json({ error: 'Task not found' });
  }

  db.prepare('DELETE FROM tasks WHERE id = ?').run(id);
  res.status(204).end();
});

app.listen(PORT, () => {
  console.log(`Server listening on http://localhost:${PORT}`);
});
