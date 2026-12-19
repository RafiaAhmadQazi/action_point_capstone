import { describe, it, expect } from 'vitest';
import { fallbackExtract } from '../lib/fallback.js';

describe('fallbackExtract', () => {
  it('finds owner, due date and priority', () => {
    const { items } = fallbackExtract('Priya will send the pricing page to legal by Friday. Urgent, blocks launch.');
    expect(items).toHaveLength(1);
    expect(items[0]).toMatchObject({ owner: 'Priya', due: 'Friday', priority: 'high' });
  });
  it('supports @mentions and low priority', () => {
    const { items } = fallbackExtract('@Lena please book the room, nice to have');
    expect(items[0]).toMatchObject({ owner: 'Lena', priority: 'low' });
  });
  it('ignores plain discussion lines', () => {
    expect(fallbackExtract('The weather was fine and we chatted about lunch.').items).toEqual([]);
  });
});
