import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { parseRawText } from '../lib/parser.js';

describe('parseRawText()', () => {
  it('parses role with comma separator', () => {
    const text = 'Role CEO/PO , Create PRD.md from the business logic here by using , 1. office-hours 2. brainstorming 3. write-spec';
    const parsed = parseRawText(text);
    assert.equal(parsed.role, 'CEO/PO');
  });

  it('parses role with colon', () => {
    const text = 'Role: CEO/PO\nGoal: Create PRD';
    const parsed = parseRawText(text);
    assert.equal(parsed.role, 'CEO/PO');
  });
});
