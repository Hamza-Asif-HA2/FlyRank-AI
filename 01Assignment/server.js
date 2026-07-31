const express = require('express');
const path = require('path');
const app = express();
const PORT = 3000;

app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

let items = [
  { id: 1, name: 'Item 1', description: 'First item' },
  { id: 2, name: 'Item 2', description: 'Second item' }
];

app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

app.get('/api/hello', (req, res) => {
  res.json({ message: 'Hello, world!', timestamp: new Date().toISOString() });
});

// app.get('/api/items', (req, res) => {
//   res.json(items);
// });

app.get('/api/items/:id', (req, res) => {
  const item = items.find((i) => i.id === Number(req.params.id));

  if (!item) {
    return res.status(404).json({ message: 'Item not found' });
  }

  res.json(item);
});

app.post('/api/items', (req, res) => {
  const { name, description } = req.body;

  if (!name) {
    return res.status(400).json({ message: 'Name is required' });
  }

  const item = {
    id: items.length ? items[items.length - 1].id + 1 : 1,
    name,
    description: description || ''
  };

  items.push(item);
  res.status(201).json(item);
});

app.put('/api/items/:id', (req, res) => {
  const item = items.find((i) => i.id === Number(req.params.id));

  if (!item) {
    return res.status(404).json({ message: 'Item not found' });
  }

  const { name, description } = req.body;

  if (name !== undefined) {
    item.name = name;
  }

  if (description !== undefined) {
    item.description = description;
  }

  res.json(item);
});

app.delete('/api/items/:id', (req, res) => {
  const index = items.findIndex((i) => i.id === Number(req.params.id));

  if (index === -1) {
    return res.status(404).json({ message: 'Item not found' });
  }

  const [deletedItem] = items.splice(index, 1);
  res.json(deletedItem);
});

app.listen(PORT, () => {
  console.log(`Server listening on http://localhost:${PORT}`);
});