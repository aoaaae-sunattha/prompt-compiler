import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { normalize, toSlug } from '../lib/schema.js';

describe('normalize()', () => {
  it('trims whitespace from role and task', () => {
    const p = normalize({ role: '  Developer  ', task: '  do the thing  ', target: 'claude' });
    assert.equal(p.role, 'Developer');
    assert.equal(p.task, 'do the thing');
  });

  it('defaults empty role to "User"', () => {
    const p = normalize({ role: '', task: 'task', target: 'gemini' });
    assert.equal(p.role, 'User');
  });

  it('normalizes target aliases', () => {
    assert.equal(normalize({ target: 'AI Agent' }).target, 'ai-agent');
    assert.equal(normalize({ target: 'Project CT' }).target, 'project-ct');
    assert.equal(normalize({ target: 'Claude' }).target, 'claude');
  });

  it('converts comma-separated constraints to array', () => {
    const p = normalize({ constraints: 'no mocks, max 100ms, read-only' });
    assert.deepEqual(p.constraints, ['no mocks', 'max 100ms', 'read-only']);
  });

  it('returns empty array for blank constraints', () => {
    const p = normalize({ constraints: '' });
    assert.deepEqual(p.constraints, []);
  });

  it('converts comma-separated tools to array', () => {
    const p = normalize({ tools: 'jest, playwright' });
    assert.deepEqual(p.tools, ['jest', 'playwright']);
  });
});

describe('toSlug()', () => {
  it('converts task to kebab-case slug', () => {
    assert.equal(toSlug('Write a PRD for the onboarding flow'), 'write-a-prd-for-the-onboarding-flow');
  });

  it('strips special characters', () => {
    assert.equal(toSlug('Fix bug! @#$ now'), 'fix-bug-now');
  });

  it('truncates at 60 characters', () => {
    const long = 'a'.repeat(80);
    assert.equal(toSlug(long).length, 60);
  });
});
