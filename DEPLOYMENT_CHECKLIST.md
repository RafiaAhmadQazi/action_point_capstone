# Deployment Checklist: ActionPoint

Fill the date, then tick each box *only after you have personally verified it*.

**Release:** v1.0.0  **Date:** ____  **Deployed by:** ____  **Production URL:** ____

## Pre-deploy
- [ ] `npm test` passes locally (27/27)
- [ ] `npm run build` succeeds locally
- [ ] No secrets committed (`.env*` is in `.gitignore`; `git log -p | grep -i sk-ant` returns nothing)
- [ ] `GEMINI_API_KEY` set in Vercel environment variables (Production)
- [ ] README setup steps tested from a fresh clone

## Post-deploy smoke test (on the live URL)
- [ ] Page loads on mobile and desktop
- [ ] "Use sample notes" → "Extract action items" returns items with banner "Extracted with Gemini."
- [ ] Empty submit is blocked; over-limit text is blocked
- [ ] Keyboard only: Tab through, submit with Enter, focus lands on results heading
- [ ] Fallback verified: temporarily remove the API key (or use an invalid one) → banner says offline rules used, no crash
- [ ] Lighthouse (mobile) ≥ 90 on Performance, Accessibility, Best Practices, SEO
- [ ] axe DevTools: 0 violations

## Failure modes covered
- [x] Anthropic API down / slow / bad output → offline fallback (tested in `tests/route.test.js`)
- [x] Invalid user input → clear message, no server error
- [x] API key never exposed to the browser (server route only)

## Rollback plan
1. Vercel → Deployments → last good deployment → **Promote to Production** (~1 min, no rebuild), or
2. `git revert <bad-commit> && git push` to redeploy from `main`.
3. If the key is compromised: revoke it in console.anthropic.com, create a new one, update Vercel env var, redeploy.

## Monitoring
Vercel runtime logs (search `[extract]` for AI-path failures), Vercel Analytics, Anthropic console usage page for spend.

**Sign-off:** ____________  **Date:** ____
