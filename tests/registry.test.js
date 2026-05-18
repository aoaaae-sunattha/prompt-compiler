import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { getAdapter } from '../lib/registry.js';

describe('registry', () => {
  it('returns a function for each known target', () => {
    for (const target of ['claude', 'gemini', 'codex', 'ai-agent', 'project-ct']) {
      const adapter = getAdapter(target);
      assert.equal(typeof adapter, 'function');
    }
  });

  it('throws a descriptive error for unknown targets', () => {
    assert.throws(
      () => getAdapter('unknown-thing'),
      err => {
        assert.match(err.message, /Unknown target/);
        assert.match(err.message, /unknown-thing/);
        return true;
      }
    );
  });

  it('adapter functions return a non-empty string', () => {
    const payload = {
      role: 'Developer', task: 'test', target: 'claude',
      constraints: [], tools: [], outputFormat: '', context: '',
    };
    for (const target of ['claude', 'gemini', 'codex', 'ai-agent', 'project-ct']) {
      const adapter = getAdapter(target);
      const out = adapter({ ...payload, target });
      assert.equal(typeof out, 'string');
      assert.ok(out.length > 0);
    }
  });
});
