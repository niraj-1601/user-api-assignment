// index.js

// ------------------ Import Express ------------------
const express = require('express');
const app = express();

// Middleware to parse JSON bodies
app.use(express.json());

// ------------------ In-Memory Data Source ------------------
let users = [
  { id: "1", firstName: "Anshika", lastName: "Agarwal", hobby: "Teaching" },
  { id: "2", firstName: "Rohan", lastName: "Sharma", hobby: "Gaming" },
];

// ------------------ Middleware ------------------

// Logger middleware: logs HTTP method, URL, and status code
app.use((req, res, next) => {
  res.on('finish', () => {
    console.log(`${req.method} ${req.originalUrl} -> ${res.statusCode}`);
  });
  next();
});

// Validation middleware for POST and PUT routes
function validateUser(req, res, next) {
  const { firstName, lastName, hobby } = req.body;
  if (!firstName || !lastName || !hobby) {
    return res.status(400).json({ error: "firstName, lastName, and hobby are required" });
  }
  next();
}

// ------------------ Routes ------------------

// GET /users - Fetch all users
app.get('/users', (req, res) => {
  res.status(200).json(users);
});

// GET /users/:id - Fetch a user by ID
app.get('/users/:id', (req, res) => {
  const user = users.find(u => u.id === req.params.id);
  if (!user) return res.status(404).json({ error: "User not found" });
  res.status(200).json(user);
});

// POST /user - Add a new user
app.post('/user', validateUser, (req, res) => {
  const newUser = {
    id: (users.length + 1).toString(), // Simple ID generation
    firstName: req.body.firstName,
    lastName: req.body.lastName,
    hobby: req.body.hobby,
  };
  users.push(newUser);
  res.status(201).json(newUser); // 201 = Created
});

// PUT /user/:id - Update an existing user
app.put('/user/:id', validateUser, (req, res) => {
  const userIndex = users.findIndex(u => u.id === req.params.id);
  if (userIndex === -1) return res.status(404).json({ error: "User not found" });

  users[userIndex] = { id: req.params.id, ...req.body };
  res.status(200).json(users[userIndex]);
});

// DELETE /user/:id - Delete a user
app.delete('/user/:id', (req, res) => {
  const userIndex = users.findIndex(u => u.id === req.params.id);
  if (userIndex === -1) return res.status(404).json({ error: "User not found" });

  const deletedUser = users.splice(userIndex, 1);
  res.status(200).json({ message: "User deleted", user: deletedUser[0] });
});

// ------------------ Error Handling ------------------

// Catch-all error handler for unexpected errors
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ error: "Something went wrong!" });
});

// ------------------ Start Server ------------------
const PORT = 3000;
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});