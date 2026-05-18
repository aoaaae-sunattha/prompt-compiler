import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { compile as compileClaude } from '../adapters/claude.js';
import { compile as compileGemini } from '../adapters/gemini.js';
import { compile as compileCodex } from '../adapters/codex.js';
import { compile as compileAiAgent } from '../adapters/ai-agent.js';
import { compile as compileProjectCT } from '../adapters/project-ct.js';

const BASE_PAYLOAD = {
  role: 'QA Engineer',
  task: 'Write tests for the login flow',
  target: 'claude',
  constraints: ['no mocks', 'max 3 seconds per test'],
  tools: ['playwright'],
  outputFormat: 'markdown',
  context: 'The login uses OAuth2 with a PKCE flow.',
};

const EMPTY_PAYLOAD = {
  role: 'User',
  task: 'Do something',
  target: 'claude',
  constraints: [],
  tools: [],
  outputFormat: '',
  context: '',
};

describe('Claude adapter', () => {
  it('contains required XML-like sections', () => {
    const out = compileClaude(BASE_PAYLOAD);
    assert.match(out, /<role>/);
    assert.match(out, /<task>/);
    assert.match(out, /<output_format>/);
  });

  it('includes the role', () => {
    assert.match(compileClaude(BASE_PAYLOAD), /QA Engineer/);
  });

  it('includes the task', () => {
    assert.match(compileClaude(BASE_PAYLOAD), /Write tests for the login flow/);
  });

  it('omits empty optional sections', () => {
    const out = compileClaude(EMPTY_PAYLOAD);
    assert.doesNotMatch(out, /<constraints>/);
    assert.doesNotMatch(out, /<tools>/);
  });

  it('includes constraints when present', () => {
    const out = compileClaude(BASE_PAYLOAD);
    assert.match(out, /<constraints>/);
    assert.match(out, /no mocks/);
  });

  it('includes instructions when provided', () => {
    const withInstructions = { ...BASE_PAYLOAD, instructions: 'Step 1 — Think carefully.' };
    assert.match(compileClaude(withInstructions), /<instructions>/);
  });
});

describe('Gemini adapter', () => {
  it('contains required Markdown sections', () => {
    const out = compileGemini(BASE_PAYLOAD);
    assert.match(out, /## Role/);
    assert.match(out, /## Context/);
    assert.match(out, /## Task/);
    assert.match(out, /## Constraints/);
    assert.match(out, /## Expected Output/);
  });

  it('includes stepwise instructions', () => {
    assert.match(compileGemini(BASE_PAYLOAD), /step by step/);
  });

  it('handles empty optional fields cleanly', () => {
    const out = compileGemini(EMPTY_PAYLOAD);
    assert.match(out, /None specified/);
  });
});

describe('Codex adapter', () => {
  it('uses a code-comment block format', () => {
    const out = compileCodex(BASE_PAYLOAD);
    assert.match(out, /\/\*\*/);
    assert.match(out, /\*\//);
  });

  it('contains objective, constraints, and deliverable', () => {
    const out = compileCodex(BASE_PAYLOAD);
    assert.match(out, /TASK/);
    assert.match(out, /CONSTRAINTS/);
    assert.match(out, /DELIVERABLE/);
  });

  it('handles empty optional fields cleanly', () => {
    const out = compileCodex(EMPTY_PAYLOAD);
    assert.match(out, /None/);
  });
});

describe('AI Agent adapter', () => {
  it('contains mission, tools, boundaries, and deliverables sections', () => {
    const out = compileAiAgent(BASE_PAYLOAD);
    assert.match(out, /## Mission/);
    assert.match(out, /## Available Tools/);
    assert.match(out, /## Action Boundaries/);
    assert.match(out, /## Deliverables/);
  });

  it('includes execution protocol', () => {
    assert.match(compileAiAgent(BASE_PAYLOAD), /Execution Protocol/);
  });

  it('handles empty optional fields cleanly', () => {
    const out = compileAiAgent(EMPTY_PAYLOAD);
    assert.match(out, /No specific tools declared/);
  });
});

describe('Project CT adapter', () => {
  it('contains all required QA sections', () => {
    const out = compileProjectCT(BASE_PAYLOAD);
    assert.match(out, /Happy Path/);
    assert.match(out, /Edge Cases/);
    assert.match(out, /Error Handling/);
    assert.match(out, /Deterministic vs Probabilistic/);
    assert.match(out, /CT-AI/);
  });

  it('includes expected test suite output section', () => {
    assert.match(compileProjectCT(BASE_PAYLOAD), /Expected Test Suite Output/);
  });

  it('handles empty optional fields cleanly', () => {
    const out = compileProjectCT(EMPTY_PAYLOAD);
    assert.match(out, /None specified/);
  });
});
