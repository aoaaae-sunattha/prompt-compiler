/**
 * Claude adapter — XML-like tagged sections.
 * Claude responds well to explicit role/context/task/constraints/instructions/output blocks.
 */

export function compile(payload) {
  const { role, task, context, constraints, tools, outputFormat, instructions } = payload;

  const constraintLines = constraints.length
    ? constraints.map(c => `  - ${c}`).join('\n')
    : null;

  const toolLines = tools.length
    ? tools.map(t => `  - ${t}`).join('\n')
    : null;

  const parts = [];

  parts.push(`<role>\n${role}\n</role>`);

  if (context) {
    parts.push(`<context>\n${context}\n</context>`);
  }

  parts.push(`<task>\n${task}\n</task>`);

  if (constraintLines) {
    parts.push(`<constraints>\n${constraintLines}\n</constraints>`);
  }

  if (toolLines) {
    parts.push(`<tools>\n${toolLines}\n</tools>`);
  }

  if (instructions) {
    parts.push(`<instructions>\n${instructions}\n</instructions>`);
  }

  parts.push(`<output_format>\n${outputFormat || 'Use clear, structured prose. Be explicit, thorough, and role-appropriate in your response.'}\n</output_format>`);

  return parts.join('\n\n');
}
