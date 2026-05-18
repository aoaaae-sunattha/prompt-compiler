/**
 * Codex adapter — implementation-first, code-comment/code-task block style.
 * Direct engineering framing with clear objective, constraints, and deliverable.
 */

export function compile(payload) {
  const { role, task, context, constraints, tools, outputFormat } = payload;

  const constraintLines = constraints.length
    ? constraints.map(c => `// - ${c}`).join('\n')
    : '// - None';

  const toolLines = tools.length
    ? tools.map(t => `// - ${t}`).join('\n')
    : '// - None';

  const deliverable = outputFormat
    ? `// Deliver as: ${outputFormat}`
    : '// Deliver working code or a concrete implementation artifact.';

  const contextNote = context
    ? `// Background: ${context}`
    : '// No additional context.';

  return `/**
 * TASK
 * ----
 * Role      : ${role}
 * Objective : ${task}
 *
 * CONTEXT
 * -------
${contextNote.split('\n').map(l => ' * ' + l.replace(/^\/\/\s?/, '')).join('\n')}
 *
 * CONSTRAINTS
 * -----------
${constraintLines.split('\n').map(l => ' * ' + l.replace(/^\/\/\s?/, '')).join('\n')}
 *
 * TOOLS / INTEGRATIONS
 * --------------------
${toolLines.split('\n').map(l => ' * ' + l.replace(/^\/\/\s?/, '')).join('\n')}
 *
 * DELIVERABLE
 * -----------
 * ${deliverable.replace(/^\/\/\s?/, '')}
 * Be precise, minimal, and implementation-ready.
 */`;
}
