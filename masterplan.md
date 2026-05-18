# Cross-Agent Prompt Compiler Master Plan

## Objective
Implement a prompt-engineering skill that interviews the user, converts their input into a normalized prompt payload, and compiles that payload into the right prompt dialect for AI Agent, Codex, Claude, Gemini, or Project CT.

## Delivery Strategy
Build this in small phases so the CLI works early, then add quality and extensibility.

## Phase 1: Foundation

### Step 1: Initialize the project
Create the Node.js package and install CLI dependencies.

Tasks:
1. Run `npm init -y`.
2. Install `inquirer`.
3. Optionally install `chalk` for output formatting.
4. Add `start` and `test` scripts to `package.json`.

### Step 2: Create the project structure
Set up the base folders and files.

Target structure:
```text
prompt-skill/
├── adapters/
│   ├── ai-agent.js
│   ├── claude.js
│   ├── codex.js
│   ├── gemini.js
│   └── project-ct.js
├── lib/
│   ├── registry.js
│   ├── schema.js
│   └── wizard.js
├── tests/
├── index.js
└── package.json
```

### Step 3: Define the internal prompt schema
Create one normalized data model used by every adapter.

Proposed payload:
```js
{
  role: "",
  task: "",
  target: "",
  constraints: [],
  tools: [],
  outputFormat: "",
  context: ""
}
```

Reason:
This keeps the wizard separate from rendering and makes adapters easy to test.

## Phase 2: Wizard Flow

### Step 4: Build the interactive interview
Implement `lib/wizard.js` to ask the user for:
1. Perspective
2. Task
3. Target platform
4. Optional constraints
5. Optional tool context
6. Optional output preference

### Step 5: Normalize the answers
Implement `lib/schema.js` to convert raw CLI answers into the internal prompt payload.

Rules:
1. Trim whitespace.
2. Convert empty answers into safe defaults.
3. Normalize target names into adapter keys such as `claude` or `project-ct`.
4. Normalize optional comma-separated values into arrays.

## Phase 3: Adapter Pattern

### Step 6: Create the adapter registry
Implement `lib/registry.js`.

Responsibilities:
1. Map target keys to adapter functions.
2. Throw a clear error when a target is missing.
3. Keep adapter lookup centralized.

### Step 7: Implement the Claude adapter
Purpose:
Render XML-like prompt sections.

Required sections:
1. `<role>`
2. `<context>`
3. `<task>`
4. `<constraints>`
5. `<output>`

### Step 8: Implement the Gemini adapter
Purpose:
Render grounded Markdown.

Required sections:
1. `Role`
2. `Context`
3. `Task`
4. `Constraints`
5. `Expected Output`

Style notes:
1. Use strong headings.
2. Encourage explicit reasoning flow.
3. Keep the structure readable in plain text.

### Step 9: Implement the Codex adapter
Purpose:
Render an implementation-first prompt.

Required format:
1. Wrap as a code comment or code-task block.
2. Include clear objective, constraints, and deliverable.
3. Keep phrasing direct and engineering-focused.

### Step 10: Implement the AI Agent adapter
Purpose:
Render an agent-ready instruction block.

Required sections:
1. Role
2. Mission
3. Available tools
4. Boundaries
5. Deliverables

### Step 11: Implement the Project CT adapter
Purpose:
Render QA and CT-AI aligned prompts.

Required sections:
1. Testing objective
2. Happy path coverage
3. Edge cases
4. Error handling
5. Deterministic vs probabilistic analysis
6. Expected test suite output

## Phase 4: Entry Point and Output

### Step 12: Wire the entry point
Implement `index.js` to:
1. run the wizard,
2. normalize answers,
3. resolve the adapter,
4. compile the prompt,
5. print the final output.

### Step 13: Improve terminal presentation
Add readable output formatting.

Examples:
1. Print a section divider before the generated prompt.
2. Show the selected target and role.
3. Keep output copy-paste friendly.

## Phase 5: Quality and Testing

### Step 14: Add adapter unit tests
Test each adapter with a fixed payload and verify:
1. required sections are present,
2. target-specific style is preserved,
3. empty optional values are handled cleanly.

### Step 15: Add snapshot tests
Capture sample prompt outputs for:
1. Claude
2. Gemini
3. Codex
4. AI Agent
5. Project CT

### Step 16: Add non-interactive test coverage
Test the compiler pipeline without user prompts by calling schema and adapter functions directly.

## Phase 6: Step-Up Features

### Step 17: Add non-interactive CLI flags
Support:
1. `--role`
2. `--task`
3. `--target`
4. `--constraints`
5. `--tools`
6. `--output`

Why:
This makes the tool scriptable and easier to use in automations.

### Step 18: Add config-driven personas and templates
Move roles and reusable fragments into config files.

Benefits:
1. Easier maintenance
2. Domain customization
3. Cleaner scaling across teams

### Step 19: Add save/export options
Support:
1. stdout only
2. save to `.md`
3. save to `.txt`
4. optional JSON export of the normalized payload

## Implementation Notes

### Prompt phrasing principles
Use these rules across all adapters:
1. Start with role clarity.
2. Keep the task concrete.
3. State constraints explicitly.
4. Define the expected output.
5. Respect the native style of the target model.

### Adapter design rules
1. Each adapter should be a pure function.
2. Adapters should accept only normalized payload data.
3. Adapters should not prompt the user directly.
4. Adapters should be easy to add, remove, or test in isolation.

## Definition of Done
The first usable release is done when:
1. The CLI asks for perspective, task, and target.
2. All five adapters generate distinct outputs.
3. The output is readable and copy-paste ready.
4. Tests cover the main compilation path.
5. A new adapter can be added with minimal changes outside the registry.

## Suggested Build Order
1. `package.json`
2. folder structure
3. `wizard.js`
4. `schema.js`
5. `registry.js`
6. `claude.js`
7. `gemini.js`
8. `codex.js`
9. `ai-agent.js`
10. `project-ct.js`
11. `index.js`
12. tests
13. CLI flags
14. config support

## Example Delivery Milestones
1. Milestone A:
Interactive wizard working with one adapter.

2. Milestone B:
All adapters wired and printable.

3. Milestone C:
Tests passing and non-interactive mode supported.

4. Milestone D:
Configurable personas and export options ready.
