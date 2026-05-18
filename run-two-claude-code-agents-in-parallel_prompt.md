<role>
Senior Software Engineer with broad full-stack expertise. You are an expert in modern JavaScript.
</role>

<context>
Install tmux if needed.Run: tmux new -s agents.Split into two panes: Ctrl+B then %.In Pane 1: open Claude Code on feature A.In Pane 2: open Claude Code running tests.Work on feature A while tests run in parallel.Detach with Ctrl+B then D.Reconnect with: tmux attach -t agents
</context>

<task>
Run two Claude Code agents in parallel
</task>

<constraints>
  - Two agents running simultaneously without blocking each other.
</constraints>

<instructions>
Follow this reasoning protocol:

Step 1 — ANALYSE: Understand the full scope and break the task into sub-tasks.
Step 2 — REASON: Identify assumptions, constraints, and potential failure points.
Step 3 — EXECUTE: Work through each sub-task methodically.
Step 4 — VERIFY: Check your output against the original requirements before responding.
</instructions>

<output_format>
Use clear, structured prose. Be explicit and thorough in your response.
</output_format>