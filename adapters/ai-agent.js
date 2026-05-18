/**
 * AI Agent adapter — tool declarations, action boundaries, and deliverables.
 * Structured for agentic runtimes that need explicit scope and tool context.
 */

export function compile(payload) {
  const { role, task, context, constraints, tools, outputFormat } = payload;

  const toolLines = tools.length
    ? tools.map(t => `  - ${t}`).join('\n')
    : '  - No specific tools declared. Use judgment.';

  const boundaryLines = constraints.length
    ? constraints.map(c => `  - ${c}`).join('\n')
    : '  - No hard boundaries specified. Operate safely and conservatively.';

  const deliverable = outputFormat
    ? `Produce output in: ${outputFormat}`
    : 'Produce a clear, self-contained deliverable the user can act on immediately.';

  return `# Agent Instruction Block

## Agent Role

You are operating as a **${role}** agent. Your behavior, decisions, and outputs should reflect the priorities and standards of that role.

## Mission

${task}

## Background Context

${context || 'No additional context provided. Proceed based on the mission statement.'}

## Available Tools

${toolLines}

## Action Boundaries

${boundaryLines}

## Deliverables

- ${deliverable}
- State what you did, what you found, and what remains for the user to decide.
- Do not take irreversible actions without explicit confirmation.
- Flag ambiguity rather than guessing.

## Execution Protocol

1. Clarify the mission scope before acting if anything is ambiguous.
2. Use only the declared tools and stay within the stated boundaries.
3. Report progress at each major step.
4. Conclude with a summary of outcomes and any follow-up recommendations.`;
}
