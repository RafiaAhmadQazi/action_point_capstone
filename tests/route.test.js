// @vitest-environment node
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { POST } from '../app/api/extract/route.js';

const req = (body) =>
  new Request('http://localhost/api/extract', { method: 'POST', body: typeof body === 'string' ? body : JSON.stringify(body) });

const claudeReply = (text) => ({ ok: true, status: 200, json: async () => ({ content: [{ type: 'text', text }] }) });

describe('POST /api/extract', () => {
  beforeEach(() => { vi.spyOn(console, 'error').mockImplementation(() => {}); });
  afterEach(() => { vi.restoreAllMocks(); vi.unstubAllGlobals(); delete process.env.ANTHROPIC_API_KEY; delete process.env.GEMINI_API_KEY; });

  it('rejects bad JSON, empty and oversized input', async () => {
    expect((await POST(req('not json'))).status).toBe(400);
    expect((await POST(req({ notes: '  ' }))).status).toBe(400);
    expect((await POST(req({ notes: 'x'.repeat(8001) }))).status).toBe(413);
  });
  it('falls back when no API key is configured', async () => {
    const res = await POST(req({ notes: 'Sam will ship the build by Friday' }));
    const data = await res.json();
    expect(data.source).toBe('fallback');
    expect(data.items[0].owner).toBe('Sam');
  });
  it('returns validated AI output on success', async () => {
    process.env.ANTHROPIC_API_KEY = 'test';
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(claudeReply('{"summary":"s","items":[{"task":"T","owner":"A","due":null,"priority":"high"}]}')));
    const data = await (await POST(req({ notes: 'anything' }))).json();
    expect(data.source).toBe('ai');
    expect(data.items[0].priority).toBe('high');
  });
  it('falls back on API errors and on malformed model output', async () => {
    process.env.ANTHROPIC_API_KEY = 'test';
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({ ok: false, status: 529, json: async () => ({}) }));
    expect((await (await POST(req({ notes: 'Sam will ship it' }))).json()).source).toBe('fallback');
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(claudeReply('I am unable to comply')));
    expect((await (await POST(req({ notes: 'Sam will ship it' }))).json()).source).toBe('fallback');
  });
  it('falls back on network failure', async () => {
    process.env.ANTHROPIC_API_KEY = 'test';
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new Error('network down')));
    expect((await (await POST(req({ notes: 'Sam will ship it' }))).json()).source).toBe('fallback');
  });
  it('uses Gemini when GEMINI_API_KEY is set and parses its response shape', async () => {
    process.env.GEMINI_API_KEY = 'test';
    const body = '{"summary":"s","items":[{"task":"T","owner":"A","due":"Friday","priority":"medium"}]}';
    const fetchMock = vi.fn().mockResolvedValue({ ok: true, status: 200, json: async () => ({ candidates: [{ content: { parts: [{ text: body }] } }] }) });
    vi.stubGlobal('fetch', fetchMock);
    const data = await (await POST(req({ notes: 'anything' }))).json();
    expect(data).toMatchObject({ source: 'ai', provider: 'gemini' });
    expect(fetchMock.mock.calls[0][0]).toContain('generativelanguage.googleapis.com');
  });
  it('falls back when Gemini rejects the request', async () => {
    process.env.GEMINI_API_KEY = 'test';
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({ ok: false, status: 403, text: async () => 'denied' }));
    expect((await (await POST(req({ notes: 'Sam will ship it' }))).json()).source).toBe('fallback');
  });
});
