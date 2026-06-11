// todo-mcp-server/src/index.js
// MCP server pre správu To-Do zoznamu
// Ukladá úlohy do súboru todos.json vedľa tohto skriptu

import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { z } from "zod";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

// Cesta k súboru kde sa ukladajú úlohy
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const TODOS_FILE = path.join(__dirname, "..", "todos.json");

// --- Pomocné funkcie na prácu so súborom ---

function loadTodos() {
  if (!fs.existsSync(TODOS_FILE)) {
    return [];
  }
  const data = fs.readFileSync(TODOS_FILE, "utf-8");
  return JSON.parse(data);
}

function saveTodos(todos) {
  fs.writeFileSync(TODOS_FILE, JSON.stringify(todos, null, 2), "utf-8");
}

function generateId() {
  return Date.now().toString();
}

// --- Vytvorenie MCP servera ---

const server = new McpServer({
  name: "todo-mcp-server",
  version: "1.0.0",
});

// Nástroj: Pridaj novú úlohu
server.tool(
  "add_task",
  "Pridá novú úlohu do zoznamu",
  {
    title: z.string().describe("Názov úlohy"),
    priority: z
      .enum(["low", "medium", "high"])
      .optional()
      .describe("Priorita úlohy: low, medium alebo high (predvolene medium)"),
  },
  async ({ title, priority = "medium" }) => {
    const todos = loadTodos();

  // Kontrola duplicít
  const duplicate = todos.find(
    (t) => t.title.toLowerCase() === title.toLowerCase() && !t.done
  );
  if (duplicate) {
    return {
      content: [{ type: "text", text: `⚠️ Úloha "${title}" už existuje v zozname!` }],
    };
  }

    const newTask = {
      id: generateId(),
      title,
      priority,
      done: false,
      createdAt: new Date().toISOString(),
    };
    todos.push(newTask);
    saveTodos(todos);
    return {
      content: [
        {
          type: "text",
          text: `✅ Úloha pridaná!\nID: ${newTask.id}\nNázov: "${title}"\nPriorita: ${priority}`,
        },
      ],
    };
  }
);

// Nástroj: Zobraz všetky úlohy
server.tool(
  "list_tasks",
  "Zobrazí všetky úlohy (voliteľne len hotové alebo len nehotové)",
  {
    filter: z
      .enum(["all", "done", "pending"])
      .optional()
      .describe("Filter: all (všetky), done (hotové), pending (nehotové)"),
  },
  async ({ filter = "all" }) => {
    const todos = loadTodos();

    let filtered = todos;
    if (filter === "done") filtered = todos.filter((t) => t.done);
    if (filter === "pending") filtered = todos.filter((t) => !t.done);

    if (filtered.length === 0) {
      return {
        content: [{ type: "text", text: "Žiadne úlohy na zobrazenie." }],
      };
    }

    const lines = filtered.map((t) => {
      const status = t.done ? "✅" : "⬜";
      const priority = { low: "🟢", medium: "🟡", high: "🔴" }[t.priority] || "🟡";
      return `${status} ${priority} [${t.id}] ${t.title}`;
    });

    return {
      content: [
        {
          type: "text",
          text: `📋 Zoznam úloh (${filter}):\n\n${lines.join("\n")}`,
        },
      ],
    };
  }
);

// Nástroj: Označ úlohu ako hotovú
server.tool(
  "complete_task",
  "Označí úlohu ako hotovú podľa jej ID",
  {
    id: z.string().describe("ID úlohy ktorú chceš označiť ako hotovú"),
  },
  async ({ id }) => {
    const todos = loadTodos();
    const task = todos.find((t) => t.id === id);

    if (!task) {
      return {
        content: [{ type: "text", text: `❌ Úloha s ID "${id}" neexistuje.` }],
      };
    }

    task.done = true;
    task.completedAt = new Date().toISOString();
    saveTodos(todos);

    return {
      content: [
        {
          type: "text",
          text: `🎉 Úloha "${task.title}" označená ako hotová!`,
        },
      ],
    };
  }
);

// Nástroj: Vymaž úlohu
server.tool(
  "delete_task",
  "Vymaže úlohu zo zoznamu podľa jej ID",
  {
    id: z.string().describe("ID úlohy ktorú chceš vymazať"),
  },
  async ({ id }) => {
    const todos = loadTodos();
    const index = todos.findIndex((t) => t.id === id);

    if (index === -1) {
      return {
        content: [{ type: "text", text: `❌ Úloha s ID "${id}" neexistuje.` }],
      };
    }

    const [removed] = todos.splice(index, 1);
    saveTodos(todos);

    return {
      content: [
        {
          type: "text",
          text: `🗑️ Úloha "${removed.title}" bola vymazaná.`,
        },
      ],
    };
  }
);

// Nástroj: Vymaž všetky hotové úlohy
server.tool(
  "clear_done",
  "Vymaže všetky úlohy ktoré sú označené ako hotové",
  {},
  async () => {
    const todos = loadTodos();
    const before = todos.length;
    const remaining = todos.filter((t) => !t.done);
    saveTodos(remaining);
    const removed = before - remaining.length;

    return {
      content: [
        {
          type: "text",
          text: `🧹 Vymazaných ${removed} hotových úloh. Zostáva ${remaining.length} úloh.`,
        },
      ],
    };
  }
);

// --- Spustenie servera ---

const transport = new StdioServerTransport();
await server.connect(transport);
