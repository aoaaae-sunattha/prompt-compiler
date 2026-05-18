# Prompt Compiler — Modular LLM prompt builder

Node.js ESM CLI that assembles, validates, and outputs system prompts for multiple LLM targets from a single source of truth. Modular blocks compiled per target.

---

## What it does

You describe a task. The compiler interviews you (or reads your flags), normalizes your answers into a shared schema, enriches the payload with domain detection and role elevation, then compiles it through a target-specific adapter into a prompt that feels native to that platform.

Output is printed to stdout and saved as `{slug}_prompt.md` in the current directory.

---

## Install

```bash
npm install
```

---

## Usage

### Interactive wizard

```bash
npm start
```

Choose between two input modes:

- **Paste & auto-fill** — paste a requirement block and the tool extracts role, task, constraints, tools, and context automatically
- **Step-by-step wizard** — answer each question in sequence with back/edit/confirm at every step

### Non-interactive (CLI flags)

```bash
node index.js --role "SRE" --task "Investigate flaky deployment alerts" --target claude
```

All flags:

| Flag | Description |
|---|---|
| `--role` | Your perspective or persona |
| `--task` | The task or requirement (required) |
| `--target` | Compilation target (required) |
| `--constraints` | Comma-separated constraints |
| `--tools` | Comma-separated tools or integrations |
| `--output` | Preferred output format (e.g. markdown, json) |
| `--context` | Background context |

---

## Targets

| Target | Output style |
|---|---|
| `claude` | XML-like tagged sections (`<role>`, `<task>`, `<constraints>`, etc.) |
| `gemini` | Structured Markdown with grounded context and stepwise reasoning |
| `codex` | Code-comment / code-task block, engineering-first framing |
| `ai-agent` | Tool declarations, action boundaries, deliverables |
| `project-ct` | QA-oriented: happy path, edge cases, deterministic vs probabilistic analysis |

---

## Perspectives

Developer · SRE · QA Manual · QA Automation · QA Reporter · PM / PO / BA · Fintech Pro

---

## Examples

```bash
# Claude — SRE prompt
node index.js --role "SRE" --task "Investigate flaky deployment alerts" --target claude

# Gemini — fintech analysis
node index.js --role "Fintech Pro" --task "Review fraud edge cases for card-not-present transactions" --target gemini --output markdown

# Project CT — QA automation
node index.js --role "QA Automation" --task "Generate test cases for the payment flow" --target project-ct --tools "jest, playwright"

# Codex — implementation task
node index.js --task "Build a login page with OAuth2 support" --target codex --constraints "no external UI libraries"
```

---

## Architecture

```
index.js              Entry point — flags parser, pipeline orchestrator
lib/wizard.js         Interactive interview (step-by-step + paste mode)
lib/parser.js         Heuristic extractor for paste-mode free text
lib/schema.js         normalize() → validate() → toSlug()
lib/enricher.js       Domain detection, role elevation, instruction generation
lib/registry.js       Maps target keys to adapter functions
adapters/claude.js    XML-like tag output
adapters/gemini.js    Structured Markdown
adapters/codex.js     Code-comment framing
adapters/ai-agent.js  Tool declarations and action boundaries
adapters/project-ct.js QA/CT-AI aligned structure
tests/                Unit + pipeline tests (34 passing)
```

### Pipeline

```
input (wizard or flags)
  → normalize()     — trim, default, resolve target aliases
  → validate()      — throw on missing task / unknown target
  → enrich()        — detect domain, elevate role, generate instructions
  → adapter(payload) — compile to target format
  → stdout + {slug}_prompt.md
```

---

## Tests

```bash
npm test
```

34 tests across adapters, schema, enricher, parser, and registry.

---

## Adding a new target

1. Create `adapters/<name>.js` — export a `compile(payload)` pure function
2. Register it in `lib/registry.js`

No changes needed anywhere else.
