/**
 * Normalizes raw wizard answers into the internal prompt payload.
 */

const TARGET_ALIASES = {
  'ai agent': 'ai-agent',
  'aiagent': 'ai-agent',
  'ai-agent': 'ai-agent',
  'claude': 'claude',
  'gemini': 'gemini',
  'codex': 'codex',
  'project ct': 'project-ct',
  'project-ct': 'project-ct',
  'projectct': 'project-ct',
};

function toArray(value) {
  if (!value || !value.trim()) return [];
  // Accept comma-separated or newline-separated (or mixed)
  return value.split(/[\n,]/).map(s => s.trim()).filter(Boolean);
}

export function normalize(answers) {
  const target = TARGET_ALIASES[(answers.target || '').toLowerCase().trim()] || (answers.target || '').toLowerCase().trim();

  const referenceFiles = toArray(answers.referenceFiles || '');
  let context = (answers.context || '').trim();
  if (referenceFiles.length) {
    const section = `Reference files:\n${referenceFiles.map(f => `  - ${f}`).join('\n')}`;
    context = [context, section].filter(Boolean).join('\n\n');
  }

  return {
    role: (answers.role || '').trim() || 'User',
    task: (answers.task || '').trim(),
    target,
    constraints: toArray(answers.constraints),
    tools: toArray(answers.tools),
    outputFormat: (answers.outputFormat || '').trim(),
    context,
  };
}

const KNOWN_TARGETS = ['claude', 'gemini', 'codex', 'ai-agent', 'project-ct'];

export function validate(payload) {
  const errors = [];
  if (!payload.task) errors.push('--task is required');
  if (!payload.target) errors.push('--target is required');
  if (payload.target && !KNOWN_TARGETS.includes(payload.target)) {
    errors.push(`unknown target "${payload.target}". Known targets: ${KNOWN_TARGETS.join(', ')}`);
  }
  if (errors.length) throw new Error(errors.join('; '));
  return payload;
}

export function toSlug(task) {
  return task
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, '')
    .trim()
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .slice(0, 60);
}
