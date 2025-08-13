const express = require('express');
const fs = require('fs');
const path = require('path');

const app = express();
app.use(express.json());

const usersFile = path.join(__dirname, 'users.json');

function readUsers() {
  if (!fs.existsSync(usersFile)) fs.writeFileSync(usersFile, '[]');
  return JSON.parse(fs.readFileSync(usersFile));
}
function writeUsers(users) {
  fs.writeFileSync(usersFile, JSON.stringify(users, null, 2));
}

// GET all users
app.get('/users', (req, res) => {
  const users = readUsers();
  res.status(200).json(users);
});

// GET user by id
app.get('/users/:id', (req, res) => {
  const users = readUsers();
  const user = users.find(u => u.id === Number(req.params.id));
  if (!user) return res.status(404).json({ message: 'User not found' });
  res.status(200).json(user);
});

// POST create user
app.post('/users', (req, res) => {
  const { username, password, email } = req.body;
  if (!username || !password || !email) {
    return res.status(400).json({ message: 'username, password, email required' });
  }
  const users = readUsers();
  const nextId = users.length ? Math.max(...users.map(u => u.id)) + 1 : 1;
  const newUser = { id: nextId, username, password, email };
  users.push(newUser);
  writeUsers(users);
  res.status(201).json(newUser);
});

// PUT update user
app.put('/users/:id', (req, res) => {
  const { username, password, email } = req.body;
  const users = readUsers();
  const idx = users.findIndex(u => u.id === Number(req.params.id));
  if (idx === -1) return res.status(404).json({ message: 'User not found' });

  const updated = {
    ...users[idx],
    ...(username !== undefined && { username }),
    ...(password !== undefined && { password }),
    ...(email !== undefined && { email })
  };
  users[idx] = updated;
  writeUsers(users);
  res.status(200).json(updated);
});

// DELETE user
app.delete('/users/:id', (req, res) => {
  const users = readUsers();
  const idx = users.findIndex(u => u.id === Number(req.params.id));
  if (idx === -1) return res.status(404).json({ message: 'User not found' });
  users.splice(idx, 1);
  writeUsers(users);
  res.status(200).json({ message: 'User deleted' });
});

module.exports = app;
