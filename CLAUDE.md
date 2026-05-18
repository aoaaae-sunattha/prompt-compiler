# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

A Node.js ESM CLI that assembles, validates, and outputs system prompts for multiple LLM targets from a single source of truth. The user is interviewed via a wizard flow; answers are normalized into a shared schema (the single source of truth), enriched with domain context, and compiled by modular per-target adapters.

Supported targets: **Claude, Gemini, Codex, AI Agent, Project CT**  
Supported perspectives (roles): **Developer, SRE, QA Manual, QA Automation, QA Reporter, PM / PO / BA, Fintech Pro**

## Commands

Once initialized:

```bash
npm start          # Run the interactive wizard
npm test           # Run all tests
node index.js      # Equivalent to npm start
```

Non-interactive (Phase 6):
```bash
node index.js --role "QA Engineer" --task "..." --target claude
```

## Architecture

```
index.js                  # Entry point: wires wizard → schema → registry → adapter → stdout
lib/wizard.js             # inquirer-based interactive interview (perspective, task, target, optional fields)
lib/schema.js             # Normalizes raw answers into the internal prompt payload
lib/registry.js           # Maps target keys (e.g. "claude", "project-ct") to adapter functions
adapters/claude.js        # XML-like tag output
adapters/gemini.js        # Structured Markdown with grounded context
adapters/codex.js         # Code-comment / code-task block style
adapters/ai-agent.js      # Tool declarations, action boundaries, deliverables
adapters/project-ct.js    # QA/CT-AI-aligned: happy path, edge cases, deterministic vs probabilistic
tests/                    # Unit + snapshot tests per adapter; also tests schema normalization
```

### Internal Prompt Payload (lib/schema.js)

```js
{
  role: "",          // perspective/persona
  task: "",          // the user's concrete task description
  target: "",        // normalized adapter key
  constraints: [],   // comma-separated → array
  tools: [],         // comma-separated → array
  outputFormat: "",  // e.g. "markdown", "json"
  context: ""        // free-form background context
}
```

### Adapter Contract

Each adapter is a **pure function**: `(payload) => string`. Adapters must not call inquirer or prompt the user. This makes them trivially testable. Add a new adapter by: (1) creating `adapters/<name>.js`, (2) registering it in `lib/registry.js`.

## Key Design Rules

- `wizard.js` is the only interactive layer; everything downstream is pure/deterministic.
- `schema.js` trims whitespace, converts empty strings to safe defaults, and normalizes comma-separated optional fields into arrays.
- `registry.js` throws a descriptive error for unknown targets (don't silently fall through).
- Adapters preserve the **native style** of the target: XML for Claude, Markdown headings for Gemini, code-comment framing for Codex.
- After compilation, the output is **always saved** as `{name}_prompt.md` (kebab-case slug from the task input) in the current working directory, in addition to being printed to stdout.

## Testing Approach

- Unit tests: call each adapter with a fixed payload and assert required sections are present.
- Snapshot tests: capture full rendered output per adapter to catch regressions.
- Non-interactive pipeline tests: call `schema.js` and adapters directly, bypassing `wizard.js`.

## Tech Stack

- **Runtime:** Node.js
- **Interactive prompts:** `inquirer` (or modern equivalent)
- **Terminal formatting:** `chalk` (optional)
- **Test runner:** whichever is configured in `package.json` (likely Jest or Node's built-in test runner)
