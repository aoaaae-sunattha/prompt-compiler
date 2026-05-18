import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { enrich } from '../lib/enricher.js';

describe('enrich()', () => {
  it('identifies PRD task as product domain and elevates generic role', () => {
    const payload = {
      role: 'User',
      task: 'Create PRD.md from the business logic here by using , 1. office-hours 2. brainstorming 3. write-spec',
      target: 'claude',
      constraints: [],
      tools: [],
      outputFormat: '',
      context: ''
    };
    const enriched = enrich(payload);
    
    // It should be a Senior Product Manager, NOT a Senior SDET
    assert.match(enriched.role, /Senior Product Manager/);
    assert.match(enriched.instructions, /DISCOVER|BRAINSTORM|SPECIFY/);
    assert.doesNotMatch(enriched.instructions, /Jest|unit test/i);
  });

  it('preserves specific roles like CEO/PO', () => {
    const payload = {
      role: 'CEO/PO',
      task: 'Create PRD.md from the business logic',
      target: 'claude',
      constraints: [],
      tools: [],
      outputFormat: '',
      context: ''
    };
    const enriched = enrich(payload);
    
    assert.equal(enriched.role, 'CEO/PO');
  });
});
