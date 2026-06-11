// todo-mcp-server/src/server.js
// Express HTTP server - REST API pre Todo frontend
// Spusti: node src/server.js

import express from "express";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const TODOS_FILE = path.join(__dirname, "..", "todos.json");
const PUBLIC_DIR = path.join(__dirname, "..", "public");

const app = express();
const PORT = 3000;

app.use(express.json());
app.use(express.static(PUBLIC_DIR));

// --- Pomocné funkcie ---

function loadTodos() {
  if (!fs.existsSync(TODOS_FILE)) return [];
  return JSON.parse(fs.readFileSync(TODOS_FILE, "utf-8"));
}

function saveTodos(todos) {
  fs.writeFileSync(TODOS_FILE, JSON.stringify(todos, null, 2), "utf-8");
}

function generateId() {
  return Date.now().toString();
}

// --- REST API ---

// GET /api/todos - všetky úlohy
app.get("/api/todos", (req, res) => {
  res.json(loadTodos());
});

// POST /api/todos - pridaj úlohu
app.post("/api/todos", (req, res) => {
  const { title, priority = "medium" } = req.body;
  if (!title) return res.status(400).json({ error: "Názov úlohy je povinný" });

  const todos = loadTodos();

  // Kontrola duplicít - rovnaký názov a ešte nie je hotová
  const duplicate = todos.find(
    (t) => t.title.toLowerCase() === title.toLowerCase() && !t.done
  );
  if (duplicate) {
    return res.status(409).json({ error: "Táto úloha už existuje" });
  }

  const task = {
    id: generateId(),
    title,
    priority,
    done: false,
    createdAt: new Date().toISOString(),
  };
  todos.push(task);
  saveTodos(todos);
  res.status(201).json(task);
});

// PATCH /api/todos/:id - označ ako hotovú
app.patch("/api/todos/:id", (req, res) => {
  const todos = loadTodos();
  const task = todos.find((t) => t.id === req.params.id);
  if (!task) return res.status(404).json({ error: "Úloha nenájdená" });

  task.done = !task.done;
  if (task.done) task.completedAt = new Date().toISOString();
  else delete task.completedAt;

  saveTodos(todos);
  res.json(task);
});

// DELETE /api/todos/:id - vymaž úlohu
app.delete("/api/todos/:id", (req, res) => {
  const todos = loadTodos();
  const index = todos.findIndex((t) => t.id === req.params.id);
  if (index === -1) return res.status(404).json({ error: "Úloha nenájdená" });

  const [removed] = todos.splice(index, 1);
  saveTodos(todos);
  res.json(removed);
});

// DELETE /api/todos/done/clear - vymaž hotové
app.delete("/api/todos/done/clear", (req, res) => {
  const todos = loadTodos();
  const remaining = todos.filter((t) => !t.done);
  saveTodos(remaining);
  res.json({ removed: todos.length - remaining.length });
});

// --- Spustenie ---

app.listen(PORT, () => {
  console.log(`✅ Todo server beží na http://localhost:${PORT}`);
});
