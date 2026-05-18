<role>
Technical Content Writer
</role>

<context>
Prompt Compiler is a Node.js ESM CLI. It interviews users via wizard or CLI flags, normalizes answers into a shared schema, validates the payload, enriches it with domain detection and role elevation, then compiles through a modular adapter into the target LLM's native prompt format. Output is saved as a .md file. The tool does not call any LLM API — it is a compile-time prompt engineering tool. Adapters: Claude uses XML-like tags, Gemini uses structured Markdown, Codex uses code-comment blocks, AI Agent uses tool declarations and boundaries, Project CT uses QA-oriented structure.
</context>

<task>
Write three content blocks: (1) WHAT THIS PROJECT IS — what Prompt Compiler does, how input becomes output, and what makes it different from writing a prompt manually. (2) WHAT THE AI STACK IS USED FOR — which LLM targets are supported (Claude, Gemini, Codex, AI Agent, Project CT), what each adapter produces, why output differs per target, and that no LLM is called at runtime. (3) THE VALUE OF THIS PROJECT — what problem it solves, who benefits, and what someone gets that a generic prompt template cannot provide.
</task>

<constraints>
  - No bullet lists in block 1. Each block max 120 words. No hype words like powerful or seamless. Each block must be self-contained.
</constraints>

<instructions>
Follow this reasoning protocol:

Step 1 — ANALYSE: Understand the full scope and break the task into sub-tasks.
Step 2 — REASON: Identify assumptions, constraints, and potential failure points.
Step 3 — EXECUTE: Work through each sub-task methodically.
Step 4 — VERIFY: Check your output against the original requirements before responding.
</instructions>

<output_format>
Three clearly labelled prose blocks. Plain language. No marketing.
</output_format>