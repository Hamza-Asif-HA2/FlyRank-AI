const ledgerEl = document.getElementById('ledger');
const emptyEl = document.getElementById('empty');
const totalsEl = document.getElementById('totals');
const formEl = document.getElementById('add-form');
const inputEl = document.getElementById('title-input');
const errorEl = document.getElementById('error');

const CHECK_SVG =
  '<svg viewBox="0 0 12 12" fill="none" xmlns="http://www.w3.org/2000/svg">' +
  '<path d="M2 6.2L4.7 9L10 3" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/>' +
  '</svg>';

function showError(message) {
  errorEl.textContent = message;
  errorEl.hidden = false;
}

function clearError() {
  errorEl.hidden = true;
  errorEl.textContent = '';
}

function renderTotals(tasks) {
  const done = tasks.filter((t) => t.done).length;
  const open = tasks.length - done;
  totalsEl.textContent = `${open} open · ${done} done`;
}

function renderTasks(tasks) {
  ledgerEl.innerHTML = '';
  emptyEl.hidden = tasks.length > 0;

  tasks.forEach((task) => {
    const li = document.createElement('li');
    li.className = 'task' + (task.done ? ' is-done' : '');
    li.dataset.id = task.id;

    li.innerHTML = `
      <button class="task__check" aria-label="${task.done ? 'Mark as not done' : 'Mark as done'}">
        ${CHECK_SVG}
      </button>
      <span class="task__title"></span>
      <span class="task__id">#${task.id}</span>
      <button class="task__delete" aria-label="Delete task">×</button>
    `;
    li.querySelector('.task__title').textContent = task.title;
    ledgerEl.appendChild(li);
  });

  renderTotals(tasks);
}

async function loadTasks() {
  const res = await fetch('/tasks');
  const tasks = await res.json();
  renderTasks(tasks);
  return tasks;
}

async function addTask(title) {
  const res = await fetch('/tasks', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ title }),
  });

  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(body.error || 'Could not add task');
  }

  return res.json();
}

async function toggleTask(id, done) {
  const res = await fetch(`/tasks/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ done }),
  });
  if (!res.ok) throw new Error('Could not update task');
  return res.json();
}

async function deleteTask(id) {
  const res = await fetch(`/tasks/${id}`, { method: 'DELETE' });
  if (!res.ok && res.status !== 204) throw new Error('Could not delete task');
}

// ---- Event wiring ----

formEl.addEventListener('submit', async (e) => {
  e.preventDefault();
  clearError();

  const title = inputEl.value.trim();
  if (!title) {
    showError('Title is required');
    return;
  }

  try {
    await addTask(title);
    inputEl.value = '';
    await loadTasks();
  } catch (err) {
    showError(err.message);
  }
});

ledgerEl.addEventListener('click', async (e) => {
  const row = e.target.closest('.task');
  if (!row) return;
  const id = row.dataset.id;

  if (e.target.closest('.task__check')) {
    const wasDone = row.classList.contains('is-done');
    row.classList.toggle('is-done'); // optimistic UI
    try {
      await toggleTask(id, !wasDone);
      await loadTasks();
    } catch (err) {
      row.classList.toggle('is-done'); // revert on failure
      showError(err.message);
    }
  }

  if (e.target.closest('.task__delete')) {
    row.classList.add('is-leaving');
    try {
      await deleteTask(id);
      setTimeout(() => loadTasks(), 160);
    } catch (err) {
      row.classList.remove('is-leaving');
      showError(err.message);
    }
  }
});

loadTasks().catch(() => showError('Could not load tasks. Is the server running?'));
