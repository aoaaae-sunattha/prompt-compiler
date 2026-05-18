# Prompt Engineering Skill PRD

## Title
Cross-Agent Prompt Compiler Skill

## Summary
Build a CLI skill that turns one user task into the right prompt format for different AI targets: AI Agent, Codex, Claude, Gemini, and Project CT. The system should ask the user for a perspective, a task, and a target platform, then compile the result into the target platform's preferred prompt dialect through adapters.

## Problem
Teams currently write one generic prompt and reuse it across different AI systems. That causes poor results because each target has different strengths, formatting preferences, and control patterns.

Examples:
- Claude responds well to XML-like structure and explicit sections.
- Gemini benefits from structured Markdown and grounded context.
- Codex works best with direct implementation framing and code-oriented instructions.
- AI agents often need tool declarations and action boundaries.
- Project CT needs QA-oriented structure aligned to testing heuristics and CT-AI principles.

## Goal
Create a simple, reusable prompt-engineering skill that:
- collects task inputs through a wizard flow,
- maps the task into a shared internal prompt model,
- compiles that model into a target-specific prompt,
- outputs a prompt that feels native to the selected platform.

## Non-Goals
- Building a full web UI in v1.
- Calling external AI APIs directly in v1.
- Auto-evaluating prompt quality with live model scoring in v1.
- Supporting unlimited personas or targets in the first release.

## Primary Users
- Prompt engineers
- Developers
- PMs, POs, BAs
- QA Manual Engineers
- QA Automation Engineers
- QA Reporters
- SREs
- Fintech domain specialists
- AI Academy users working with Project CT
- Anyone writing a PRD or requirements document
- Anyone writing a masterplan, sprint plan, or phased implementation plan
- Anyone setting up a project or delivery plan

## Key Use Cases
1. A QA engineer selects `QA Engineer`, enters `Write a test for the Koda BNPL login`, selects `Project CT`, and gets a structured testing prompt.
2. A developer selects `SRE`, enters `Investigate flaky deployment alerts`, selects `Claude`, and gets an XML-structured prompt.
3. A fintech analyst selects `Fintech Pro`, enters `Review fraud edge cases for card-not-present transactions`, selects `Gemini`, and gets grounded Markdown instructions.
4. A coding agent user selects `Codex`, enters an implementation task, and gets a direct code-task prompt in a code-comment style.
5. A QA automation engineer selects `QA Automation`, enters `Generate automated test cases for the payment flow`, selects `Codex`, and gets an implementation-oriented test prompt saved as `payment-flow-tests_prompt.md`.
6. A QA reporter selects `QA Reporter`, enters `Summarise test results for the sprint review`, selects `Gemini`, and gets a grounded Markdown reporting prompt saved as `sprint-review-summary_prompt.md`.
7. A PM or BA selects `PM`, enters `Write a PRD for the onboarding flow redesign`, selects `Claude`, and gets a structured requirements prompt saved as `onboarding-prd_prompt.md`.
8. A PO selects `PM`, enters `Write a masterplan with phases and sprint breakdown for feature X`, selects `Gemini`, and gets a phased delivery plan prompt saved as `feature-x-masterplan_prompt.md`.
9. A BA selects `PM`, enters `Set up a project delivery plan for Q3`, selects `AI Agent`, and gets an agent-ready planning prompt with boundaries and deliverables saved as `q3-delivery-plan_prompt.md`.

## User Workflow
1. Start the CLI command, for example `/skill create prompt`.
2. Select a perspective.
3. Enter the task or requirement.
4. Select the target platform.
5. Optionally add constraints, tools, or output preferences.
6. Receive the compiled prompt in the correct target dialect.
7. The prompt is automatically saved as `{name}_prompt.md` in the current directory.
8. Copy, reuse, share, or pipe the saved file into the next workflow.

## Product Requirements

### Functional Requirements
1. The CLI must support target selection for:
- AI Agent
- Codex
- Claude
- Gemini
- Project CT

2. The CLI must support perspective selection for:
- Developer
- SRE
- QA Manual
- QA Automation
- QA Reporter
- PM / PO / BA
- Fintech Pro

3. The system must normalize user input into a shared internal schema.

Suggested schema:
- `role`
- `task`
- `target`
- `constraints`
- `tools`
- `outputFormat`
- `context`

4. The system must use an adapter per target to render the final prompt.

5. The system must support extension by adding a new adapter file without rewriting the wizard flow.

6. The system must print the compiled prompt clearly to stdout.

7. After generating the prompt, the system must automatically save it as `{name}_prompt.md` in the current working directory, where `{name}` is a kebab-case slug derived from the user's task input. This file can be reused, shared, or piped into later workflows.

### Target-Specific Requirements
1. `Claude` adapter:
- Use XML-like tags.
- Separate role, context, task, constraints, and expected output.

2. `Gemini` adapter:
- Use structured Markdown.
- Include contextual grounding and stepwise instructions.

3. `Codex` adapter:
- Use concise, implementation-oriented phrasing.
- Format as a code-comment or code-task block.

4. `AI Agent` adapter:
- Include tool context, action boundaries, and expected deliverables.

5. `Project CT` adapter:
- Focus on QA reasoning.
- Include happy path, edge cases, error handling, deterministic vs probabilistic behavior, and CT-AI/ISO-aligned expectations.

## Project CT Domain Rules
The Project CT adapter should bias toward:
- test design clarity,
- risk-based coverage,
- repeatability,
- observable outputs,
- AI-system evaluation language,
- alignment with testing quality characteristics and structured QA review.

## UX Requirements
- The CLI should feel lightweight and fast.
- Questions should be short and clear.
- Defaults should reduce friction for repeat usage.
- Output should be readable in terminal environments.

## Technical Requirements
- Use Node.js.
- Use a prompt library such as `inquirer` or a modern equivalent.
- Organize adapters as isolated modules.
- Keep the rendering logic deterministic.
- Make the prompt compiler testable without interactive input.

## Suggested Architecture
- `index.js`: entry point
- `lib/wizard.js`: interactive prompt collection
- `lib/schema.js`: normalize answers into a prompt payload
- `adapters/*.js`: target-specific compilers
- `lib/registry.js`: target-to-adapter mapping
- `tests/`: snapshot and unit tests

## Success Metrics
- User can generate a target-specific prompt in under 30 seconds.
- New target adapters can be added in under 15 minutes.
- Prompt output is structurally distinct by target.
- Test coverage exists for each adapter.
- Early users report better first-pass prompt quality than with a generic prompt template.

## Risks
- Adapters may become shallow wrappers instead of meaningful dialect compilers.
- Persona choices may become too vague to improve results.
- Project CT requirements may stay underspecified without clearer QA reference language.
- Interactive CLI flow may be harder to automate in CI unless a non-interactive mode is added.

## Open Questions
1. Should v1 support flags for non-interactive usage, such as `--role`, `--task`, and `--target`?
2. Should prompts be exportable as Markdown or JSON in addition to plain text?
3. What exact internal standards should define `Project CT` output?
4. Should perspectives be static or loaded from config?
5. Should the tool support reusable prompt fragments or templates per domain?

## Release Recommendation
Ship in two stages:
1. CLI wizard plus five adapters.
2. Non-interactive mode, config support, tests, and prompt template extensibility.
