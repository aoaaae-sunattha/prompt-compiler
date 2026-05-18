/**
 * Project CT adapter — QA and CT-AI aligned prompt.
 * Covers happy path, edge cases, error handling, deterministic vs probabilistic behavior,
 * and CT-AI/ISO-aligned evaluation expectations.
 */

export function compile(payload) {
  const { role, task, context, constraints, tools, outputFormat } = payload;

  const constraintLines = constraints.length
    ? constraints.map(c => `- ${c}`).join('\n')
    : '- None specified';

  const toolLines = tools.length
    ? tools.map(t => `- ${t}`).join('\n')
    : '- None specified';

  const outputNote = outputFormat
    ? `Structure the test output as: ${outputFormat}`
    : 'Structure as a test plan or test case set with clearly labelled sections.';

  return `# Project CT — QA Prompt

## Testing Role

You are a **${role}** operating within the Project CT quality assurance framework. Apply structured, risk-based, and observable-output-focused test thinking throughout.

## Testing Objective

${task}

## Background Context

${context || '_No additional context provided._'}

## Constraints

${constraintLines}

## Tools and Integrations

${toolLines}

---

## Test Design Requirements

### 1. Happy Path Coverage
- Identify the primary success scenario.
- Define the expected inputs, preconditions, and observable outputs.
- Confirm deterministic, repeatable execution.

### 2. Edge Cases
- Enumerate boundary values, empty inputs, maximum limits, and unexpected data formats.
- Consider user error, system latency, and partial state scenarios.

### 3. Error Handling
- Identify what the system should do when it fails.
- Verify that error messages are observable, meaningful, and non-leaking.
- Confirm graceful degradation or fallback behavior where applicable.

### 4. Deterministic vs Probabilistic Behavior
- Identify which outputs are deterministic (must always match) and which are probabilistic (require range or heuristic assertions).
- For AI-generated outputs: define what constitutes acceptable variation vs a defect.
- Apply CT-AI evaluation language: relevance, coherence, faithfulness, hallucination risk.

### 5. CT-AI and ISO-Aligned Expectations
- Map test coverage to quality characteristics: correctness, reliability, safety, security, usability.
- Flag any AI-system risks: bias, data drift, non-determinism, or out-of-scope responses.
- Ensure tests are repeatable, observable, and reviewable by a third party.

---

## Expected Test Suite Output

${outputNote}
Include: test ID, preconditions, steps, expected result, pass/fail criteria.`;
}
