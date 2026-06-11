# 📝 Todo MCP Server

MCP server pre správu To-Do zoznamu. Umožňuje Claude-ovi pridávať, zobrazovať, dokončovať a mazať úlohy — priamo v chate!

---

## 🛠️ Inštalácia

### 1. Požiadavky
- [Node.js](https://nodejs.org/) verzia 18 alebo novšia
- [Claude Desktop](https://claude.ai/download)

### 2. Stiahni a nainštaluj závislosti

```bash
cd todo-mcp-server
npm install
```

---

## ⚙️ Prepojenie s Claude Desktop

### macOS
Otvor súbor:
```
~/Library/Application Support/Claude/claude_desktop_config.json
```

### Windows
Otvor súbor:
```
%APPDATA%\Claude\claude_desktop_config.json
```

Ak súbor neexistuje, vytvor ho. Vlož do neho nasledujúci obsah (uprav cestu):

```json
{
  "mcpServers": {
    "todo": {
      "command": "node",
      "args": ["/ABSOLÚTNA/CESTA/K/todo-mcp-server/src/index.js"]
    }
  }
}
```

> ⚠️ Dôležité: Nahraď `/ABSOLÚTNA/CESTA/K/` skutočnou cestou na tvojom počítači.
> Napríklad na macOS: `/Users/jan/projekty/todo-mcp-server/src/index.js`
> Na Windows: `C:\\Users\\jan\\projekty\\todo-mcp-server\\src\\index.js`

### 3. Reštartuj Claude Desktop

Po uložení konfigurácie reštartuj Claude Desktop. V dolnej časti chatovacieho okna by sa mal objaviť ikona nástrojov (🔧).

---

## 🚀 Použitie

Po prepojení môžeš Claude-ovi písať napríklad:

- `"Pridaj úlohu: Kúpiť mlieko s vysokou prioritou"`
- `"Zobraz mi všetky úlohy"`
- `"Označ úlohu [ID] ako hotovú"`
- `"Vymaž úlohu [ID]"`
- `"Vyčisti všetky hotové úlohy"`

---

## 📂 Štruktúra projektu

```
todo-mcp-server/
├── src/
│   └── index.js      ← hlavný kód servera
├── todos.json         ← sem sa ukladajú úlohy (vytvorí sa automaticky)
├── package.json
└── README.md
```

---

## 🔧 Dostupné nástroje

| Nástroj | Popis |
|---|---|
| `add_task` | Pridá novú úlohu (voliteľne s prioritou) |
| `list_tasks` | Zobrazí úlohy (filter: all / done / pending) |
| `complete_task` | Označí úlohu ako hotovú |
| `delete_task` | Vymaže úlohu |
| `clear_done` | Vymaže všetky hotové úlohy |
