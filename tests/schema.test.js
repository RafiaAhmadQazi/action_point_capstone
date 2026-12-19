import { describe, it, expect } from 'vitest';
import { parseModelJson, toMarkdown } from '../lib/schema.js';

describe('parseModelJson', () => {
  const good = '{"summary":"Sync","items":[{"task":"Send pricing","owner":"Priya","due":"Friday","priority":"high"}]}';
  it('parses clean JSON', () => {
    expect(parseModelJson(good).items[0].owner).toBe('Priya');
  });
  it('tolerates code fences and surrounding prose', () => {
    expect(parseModelJson('Here you go:\n```json\n' + good + '\n```').items).toHaveLength(1);
  });
  it('applies defaults for missing optional fields', () => {
    const r = parseModelJson('{"items":[{"task":"Do thing"}]}');
    expect(r.items[0]).toEqual({ task: 'Do thing', owner: null, due: null, priority: 'medium' });
  });
  it('rejects invalid priority, non-JSON and empty input', () => {
    expect(() => parseModelJson('{"items":[{"task":"x","priority":"urgent"}]}')).toThrow();
    expect(() => parseModelJson('sorry, I cannot help')).toThrow();
    expect(() => parseModelJson(undefined)).toThrow();
  });
});

describe('toMarkdown', () => {
  it('renders a checklist', () => {
    const md = toMarkdown([{ task: 'Ship it', owner: 'Sam', due: null, priority: 'low' }]);
    expect(md).toBe('- [ ] Ship it (owner: Sam, priority: low)');
  });
  it('handles empty lists', () => {
    expect(toMarkdown([])).toBe('_No action items._');
  });
});
