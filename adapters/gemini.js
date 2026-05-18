/**
 * Gemini adapter — structured Markdown with grounded context and stepwise reasoning.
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
    ? `Deliver the response in **${outputFormat}** format.`
    : 'Deliver a clear, well-structured response.';

  return `# Prompt

## Role

You are a **${role}**. Apply the expertise, priorities, and communication style expected of that role throughout your response.

## Context

${context || '_No additional context provided._'}

## Task

${task}

## Constraints

${constraintLines}

## Available Tools or Integrations

${toolLines}

## Instructions

1. Read the task carefully and identify the core objective.
2. Ground your reasoning in the context provided above.
3. Apply constraints strictly — do not exceed or ignore them.
4. Work step by step, making your reasoning visible.
5. Conclude with a clear, actionable outcome or deliverable.

## Expected Output

${outputNote}
Be specific, grounded, and role-appropriate.`;
}
