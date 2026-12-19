# ActionPoint

Paste messy meeting notes, get a clean list of **who does what, by when**, with priority. Built with Next.js and an LLM API (Gemini by default, Claude supported).
**Live demo:** https://actionpoint-uh7u.vercel.app

## Quick start (under 5 minutes)

```bash
git clone <your-repo-url> && cd actionpoint
cp .env.example .env.local      # add GEMINI_API_KEY (free) or ANTHROPIC_API_KEY
npm install && npm run dev      # http://localhost:3000
```

No API key? The app still works: it switches to an offline rule-based extractor and tells the user.

| Command | What it does |
|---|---|
| `npm run dev` | Start dev server |
| `npm test` | Run all tests once |
| `npm run coverage` | Tests + coverage report |
| `npm run build && npm start` | Production build and run |

## Architecture

```
app/page.js            Client page: state, fetch, focus management
app/api/extract/route.js  Server route: validates input, calls the LLM, validates output, falls back
components/NotesForm   Labelled textarea, live character count, error + loading states
components/ActionList  Semantic <ol> of items, empty state, "copy as checklist"
components/StatusBanner  Tells the user whether the AI or the offline fallback produced the result
lib/prompt.js          System prompt + user prompt wrapper
lib/schema.js          zod schema, tolerant JSON parsing, Markdown export
lib/fallback.js        Deterministic regex extractor (offline fallback)
tests/                 Vitest + Testing Library (27 tests)
```

The API key lives only on the server (`GEMINI_API_KEY` or `ANTHROPIC_API_KEY`); the browser never sees it.

## AI integration

**Problem:** action items are buried in free-form notes; people skim and miss them.
**Why an LLM:** notes have no fixed format. "Priya can you get legal the pricing page before Friday, it's blocking" needs language understanding to become `{owner: Priya, due: Friday, priority: high}`.

**How it's used**
- One call per request to the Gemini `generateContent` API (default model `gemini-3.5-flash-lite`, override with `GEMINI_MODEL`), chosen because it has a free tier. The same route also supports the Anthropic Messages API (`claude-sonnet-5-5`, set `ANTHROPIC_API_KEY`); Gemini is used when both keys exist.
- Gemini is asked for JSON output (`responseMimeType: application/json`). The system prompt demands *only* a JSON object in a fixed shape, forbids inventing owners or dates (`null` instead), and tells the model that text inside `<notes>` is untrusted data (prompt-injection defence).
- Output is parsed tolerantly (handles code fences / stray prose) and **strictly validated with zod**. Anything that fails validation is treated as an AI failure.

**Resilience (fails safely)**

| Failure | Behaviour |
|---|---|
| Empty / invalid / >8,000 char input | 400 / 413 with a plain-language message, shown in an `role="alert"` region |
| No API key, API error, timeout (20s), network failure | Offline fallback extractor; banner says results may be less accurate |
| Model returns invalid JSON or wrong schema | Offline fallback |
| Browser can't reach the server | Friendly error, form content is kept |

## Accessibility (WCAG 2.1 AA target)

Skip link, `lang`, one `h1`, labelled textarea with `aria-describedby`/`aria-invalid`, errors in `role="alert"`, status in `role="status"`, focus moves to results after extraction, 44px touch targets, visible focus rings, priority shown as text (not colour alone), `prefers-color-scheme` and `prefers-reduced-motion` respected, system fonts (no layout shift).

## Testing

`npm run coverage` → 27 tests, 5 files; components, schema, fallback, and the API route (mocked Gemini and Anthropic APIs: success, HTTP error, malformed output, network failure). Last output saved in `docs/test-output.txt`.

## Deployment & rollback

Vercel, auto-deploy from `main`. Set `GEMINI_API_KEY` in Project → Settings → Environment Variables. **Rollback:** Vercel dashboard → Deployments → previous good deployment → "Promote to Production" (or `git revert` and push). Full list in `DEPLOYMENT_CHECKLIST.md`.

## Known limitations & future work

- Fallback extractor is English-only and regex-based; it will miss implied tasks.
- No rate limiting yet (one request = one paid API call). Next step: per-IP limit via Vercel KV/Upstash.
- Dates are returned as written ("Friday"), not resolved to calendar dates.
- Notes over 8,000 characters are rejected rather than chunked.
- No persistence by design (privacy); no export beyond Markdown copy.
- Monitoring is Vercel logs + Vercel Analytics only; no alerting.

## Audit results (live URL, 19 Dec 2026)

- **Lighthouse (mobile):** Performance 89, Accessibility 100, Best Practices 96, SEO 100.
- **axe DevTools (WCAG 2.1 AA), results page after "Use sample notes":** 0 issues (0 critical, 0 serious, 0 moderate, 0 minor).
- **Improvement made after the audit:** the footer privacy line still said notes are sent to the Anthropic API, while the app uses Gemini by default. I corrected it to name the Google Gemini API so the privacy statement matches what the app actually does.
