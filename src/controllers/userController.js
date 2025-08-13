const { readUsers, writeUsers } = require("../utils/fileHandler");

// Signup
exports.signup = (req, res) => {
  const { username, password, email } = req.body;
  if (!username || !password || !email) {
    return res.status(400).json({ message: "All fields are required" });
  }

  const users = readUsers();
  const existingUser = users.find(
    (u) => u.username === username || u.email === email
  );
  if (existingUser) {
    return res.status(409).json({ message: "User already exists" });
  }

  const newUser = {
    id: users.length ? users[users.length - 1].id + 1 : 1,
    username,
    password,
    email,
  };
  users.push(newUser);
  writeUsers(users);

  res.status(201).json({ message: "User created successfully", user: newUser });
};

// Login
exports.login = (req, res) => {
  const { username, password } = req.body;
  if (!username || !password) {
    return res.status(400).json({ message: "Username and password required" });
  }

  const users = readUsers();
  const user = users.find(
    (u) => u.username === username && u.password === password
  );
  if (!user) {
    return res.status(401).json({ message: "Invalid credentials" });
  }

  res.json({ message: "Login successful", user });
};

// Get all users
exports.getAllUsers = (req, res) => {
  const users = readUsers();
  res.json(users);
};

// Get user by ID
exports.getUserById = (req, res) => {
  const { id } = req.params;
  const users = readUsers();
  const user = users.find((u) => u.id === parseInt(id));

  if (!user) {
    return res.status(404).json({ message: "User not found" });
  }

  res.json(user);
};

// Update user
exports.updateUser = (req, res) => {
  const { id } = req.params;
  const { username, email } = req.body;
  const users = readUsers();
  const userIndex = users.findIndex((u) => u.id === parseInt(id));

  if (userIndex === -1) {
    return res.status(404).json({ message: "User not found" });
  }

  if (username) users[userIndex].username = username;
  if (email) users[userIndex].email = email;

  writeUsers(users);
  res.json({ message: "User updated successfully", user: users[userIndex] });
};

// Change password
exports.changePassword = (req, res) => {
  const { id } = req.params;
  const { oldPassword, newPassword } = req.body;
  const users = readUsers();
  const userIndex = users.findIndex((u) => u.id === parseInt(id));

  if (userIndex === -1) {
    return res.status(404).json({ message: "User not found" });
  }

  if (users[userIndex].password !== oldPassword) {
    return res.status(400).json({ message: "Old password does not match" });
  }

  users[userIndex].password = newPassword;
  writeUsers(users);
  res.json({ message: "Password changed successfully" });
};

// Delete user
exports.deleteUser = (req, res) => {
  const { id } = req.params;
  let users = readUsers();
  const userExists = users.some((u) => u.id === parseInt(id));

  if (!userExists) {
    return res.status(404).json({ message: "User not found" });
  }

  users = users.filter((u) => u.id !== parseInt(id));
  writeUsers(users);
  res.json({ message: "User deleted successfully" });
};
