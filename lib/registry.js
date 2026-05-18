import { compile as compileClaude } from '../adapters/claude.js';
import { compile as compileGemini } from '../adapters/gemini.js';
import { compile as compileCodex } from '../adapters/codex.js';
import { compile as compileAiAgent } from '../adapters/ai-agent.js';
import { compile as compileProjectCT } from '../adapters/project-ct.js';

const REGISTRY = {
  'claude': compileClaude,
  'gemini': compileGemini,
  'codex': compileCodex,
  'ai-agent': compileAiAgent,
  'project-ct': compileProjectCT,
};

export function getAdapter(target) {
  const adapter = REGISTRY[target];
  if (!adapter) {
    const known = Object.keys(REGISTRY).join(', ');
    throw new Error(`Unknown target "${target}". Known targets: ${known}`);
  }
  return adapter;
}
