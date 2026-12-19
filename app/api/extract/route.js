import { parseModelJson } from '../../../lib/schema.js';
import { fallbackExtract } from '../../../lib/fallback.js';
import { SYSTEM_PROMPT, buildUserPrompt } from '../../../lib/prompt.js';

export const runtime = 'nodejs';
export const maxDuration = 30;

export const MAX_CHARS = 8000;
const TIMEOUT_MS = 20000;

async function failWith(res, who) {
  // Server-side log only: status + short body snippet helps debugging without leaking to the client.
  let detail = '';
  try { detail = (await res.text()).slice(0, 300); } catch {}
  throw new Error(`${who} API responded ${res.status} ${detail}`.trim());
}

async function callClaude(notes, apiKey) {
  const res = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: {
      'content-type': 'application/json',
      'x-api-key': apiKey,
      'anthropic-version': '2023-06-01',
    },
    body: JSON.stringify({
      model: process.env.ANTHROPIC_MODEL || 'claude-sonnet-5-5',
      max_tokens: 1500,
      system: SYSTEM_PROMPT,
      messages: [{ role: 'user', content: buildUserPrompt(notes) }],
    }),
    signal: AbortSignal.timeout(TIMEOUT_MS),
  });
  if (!res.ok) await failWith(res, 'Anthropic');
  const data = await res.json();
  return (data.content || []).filter((b) => b.type === 'text').map((b) => b.text).join('');
}

async function callGemini(notes, apiKey) {
  const model = process.env.GEMINI_MODEL || 'gemini-3.5-flash-lite';
  const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`, {
    method: 'POST',
    headers: { 'content-type': 'application/json', 'x-goog-api-key': apiKey },
    body: JSON.stringify({
      systemInstruction: { parts: [{ text: SYSTEM_PROMPT }] },
      contents: [{ role: 'user', parts: [{ text: buildUserPrompt(notes) }] }],
      generationConfig: { responseMimeType: 'application/json', maxOutputTokens: 2000, temperature: 0.2 },
    }),
    signal: AbortSignal.timeout(TIMEOUT_MS),
  });
  if (!res.ok) await failWith(res, 'Gemini');
  const data = await res.json();
  return (data.candidates?.[0]?.content?.parts || []).map((p) => p.text || '').join('');
}

function fallback(notes, warning) {
  return Response.json({ source: 'fallback', warning, ...fallbackExtract(notes) });
}

export async function POST(request) {
  let body;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: 'Request body must be valid JSON.' }, { status: 400 });
  }
  const notes = typeof body?.notes === 'string' ? body.notes.trim() : '';
  if (!notes) return Response.json({ error: 'Paste some meeting notes first.' }, { status: 400 });
  if (notes.length > MAX_CHARS) {
    return Response.json(
      { error: `Notes are too long. Limit is ${MAX_CHARS.toLocaleString()} characters.` },
      { status: 413 }
    );
  }

  const geminiKey = process.env.GEMINI_API_KEY;
  const claudeKey = process.env.ANTHROPIC_API_KEY;
  if (!geminiKey && !claudeKey) {
    return fallback(notes, 'AI is not configured on this server, so a simpler offline method was used.');
  }
  const provider = geminiKey ? 'gemini' : 'claude';

  try {
    const text = provider === 'gemini' ? await callGemini(notes, geminiKey) : await callClaude(notes, claudeKey);
    const parsed = parseModelJson(text);
    return Response.json({ source: 'ai', provider, ...parsed });
  } catch (err) {
    // Log the reason server-side only; never leak details or the key to the client.
    console.error('[extract] AI path failed, using fallback:', err.message);
    return fallback(notes, 'The AI service had a problem, so a simpler offline method was used. Results may be less accurate.');
  }
}
