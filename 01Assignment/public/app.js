const itemsGrid = document.getElementById('items-grid');
const emptyState = document.getElementById('empty-state');
const statusLabel = document.getElementById('status-label');
const totalCount = document.getElementById('total-count');
const visibleCount = document.getElementById('visible-count');
const latestName = document.getElementById('latest-name');
const searchInput = document.getElementById('search-input');
const form = document.getElementById('item-form');
const itemIdInput = document.getElementById('item-id');
const nameInput = document.getElementById('name-input');
const descriptionInput = document.getElementById('description-input');
const formTitle = document.getElementById('form-title');
const submitBtn = document.getElementById('submit-btn');
const cancelBtn = document.getElementById('cancel-btn');
const formError = document.getElementById('form-error');
const filterButtons = Array.from(document.querySelectorAll('[data-filter]'));

const state = {
  items: [],
  filter: '',
  editingId: null,
};

function setMessage(message, isError = false) {
  formError.hidden = !message;
  formError.textContent = message || '';
  formError.style.color = isError ? '#ffb8a0' : 'var(--accent)';
}

function clearForm() {
  state.editingId = null;
  itemIdInput.value = '';
  nameInput.value = '';
  descriptionInput.value = '';
  formTitle.textContent = 'Add a new item';
  submitBtn.textContent = 'Create item';
  cancelBtn.hidden = true;
}

function beginEdit(item) {
  state.editingId = item.id;
  itemIdInput.value = item.id;
  nameInput.value = item.name;
  descriptionInput.value = item.description;
  formTitle.textContent = `Editing item #${item.id}`;
  submitBtn.textContent = 'Save changes';
  cancelBtn.hidden = false;
  nameInput.focus();
}

function escapeHTML(value) {
  return String(value)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

function applyFilter(items) {
  const search = searchInput.value.trim().toLowerCase();
  const quickFilter = state.filter.toLowerCase();

  return items.filter((item) => {
    const haystack = `${item.name} ${item.description}`.toLowerCase();
    const matchesSearch = !search || haystack.includes(search);
    const matchesQuickFilter = !quickFilter || haystack.includes(quickFilter);
    return matchesSearch && matchesQuickFilter;
  });
}

function renderStats(items, visibleItems) {
  totalCount.textContent = items.length;
  visibleCount.textContent = visibleItems.length;
  latestName.textContent = items.length ? items[items.length - 1].name : '—';
}

function renderItems() {
  const visibleItems = applyFilter(state.items);
  renderStats(state.items, visibleItems);

  itemsGrid.innerHTML = visibleItems
    .map(
      (item) => `
        <article class="card pulse" data-id="${item.id}">
          <div class="card__top">
            <div>
              <p class="eyebrow">item #${item.id}</p>
              <h3 class="card__title">${escapeHTML(item.name)}</h3>
            </div>
            <span class="card__meta">READY</span>
          </div>
          <p class="card__description">${escapeHTML(item.description || 'No description provided.')}</p>
          <div class="card__actions">
            <button type="button" class="mini mini--accent" data-action="edit">Edit</button>
            <button type="button" class="mini mini--danger" data-action="delete">Delete</button>
          </div>
        </article>
      `
    )
    .join('');

  emptyState.hidden = visibleItems.length !== 0;
  statusLabel.textContent = `${visibleItems.length} visible`;
}

async function loadItems() {
  statusLabel.textContent = 'Syncing…';
  const response = await fetch('/api/items');

  if (!response.ok) {
    throw new Error('Could not load items');
  }

  state.items = await response.json();
  renderItems();
}

async function createItem(payload) {
  const response = await fetch('/api/items', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(payload),
  });

  if (!response.ok) {
    const body = await response.json().catch(() => ({}));
    throw new Error(body.message || 'Could not create item');
  }
}

async function updateItem(id, payload) {
  const response = await fetch(`/api/items/${id}`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(payload),
  });

  if (!response.ok) {
    const body = await response.json().catch(() => ({}));
    throw new Error(body.message || 'Could not update item');
  }
}

async function deleteItem(id) {
  const response = await fetch(`/api/items/${id}`, { method: 'DELETE' });

  if (!response.ok) {
    const body = await response.json().catch(() => ({}));
    throw new Error(body.message || 'Could not delete item');
  }
}

form.addEventListener('submit', async (event) => {
  event.preventDefault();
  setMessage('');

  const name = nameInput.value.trim();
  const description = descriptionInput.value.trim();

  if (!name) {
    setMessage('Name is required.', true);
    return;
  }

  const payload = { name, description };

  try {
    if (state.editingId) {
      await updateItem(state.editingId, payload);
      setMessage(`Updated item #${state.editingId}.`);
    } else {
      await createItem(payload);
      setMessage('Created a new item.');
    }

    clearForm();
    await loadItems();
  } catch (error) {
    setMessage(error.message, true);
  }
});

cancelBtn.addEventListener('click', () => {
  setMessage('');
  clearForm();
});

searchInput.addEventListener('input', renderItems);

filterButtons.forEach((button) => {
  button.addEventListener('click', () => {
    state.filter = button.dataset.filter || '';
    filterButtons.forEach((candidate) => candidate.classList.toggle('is-active', candidate === button));
    renderItems();
  });
});

itemsGrid.addEventListener('click', async (event) => {
  const card = event.target.closest('.card');
  if (!card) return;

  const id = Number(card.dataset.id);
  const item = state.items.find((entry) => entry.id === id);
  if (!item) return;

  if (event.target.matches('[data-action="edit"]')) {
    beginEdit(item);
    setMessage('');
    return;
  }

  if (event.target.matches('[data-action="delete"]')) {
    const ok = window.confirm(`Delete ${item.name}?`);
    if (!ok) return;

    try {
      await deleteItem(id);
      state.items = state.items.filter((entry) => entry.id !== id);
      renderItems();
      if (state.editingId === id) {
        clearForm();
      }
      setMessage(`Deleted ${item.name}.`);
    } catch (error) {
      setMessage(error.message, true);
    }
  }
});

loadItems().catch((error) => {
  statusLabel.textContent = 'Offline';
  setMessage(error.message, true);
});