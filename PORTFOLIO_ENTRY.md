# Capstone Portfolio Entry: ActionPoint

## 1. Project Brief
ActionPoint turns messy meeting notes into a clear list of who is doing what, by when, and how urgent it is. It is for small teams and students who take notes in free-form text and lose track of commitments afterwards. I chose it because "extract structure from unstructured text" is a real job an LLM does far better than rules, and it let me practise accessibility, structured output, fallbacks and testing in one small app.

## 2. Live application
URL: **<PASTE VERCEL URL>**

## 3. Repository
**<PASTE GITHUB URL>**. README covers setup (`npm install && npm run dev`), architecture, AI integration (prompt, JSON schema, validation, why), and known limitations.

## 4. Testing evidence
- 27 tests passing across 5 files (components, schema, fallback, API route with mocked Claude).
- Coverage: 99% statements, 100% functions (see `docs/test-output.txt`; **attach a screenshot of your own `npm run coverage` run**).

## 5. Performance & accessibility audit
- Lighthouse (mobile): Performance **__**, Accessibility **__**, Best Practices **__**, SEO **__**  *(run on the live URL, attach screenshot)*
- axe DevTools: **__ violations** *(attach screenshot)*
- Improvement made from audit findings: **<write the real one you made, e.g. fixed a contrast issue / added meta description>**

## 6. Deployment & operation
- Deployment checklist: `DEPLOYMENT_CHECKLIST.md` (filled and signed).
- Fails safely: invalid input shows a clear alert; if the AI call fails, times out or returns invalid JSON, the app falls back to an offline extractor and tells the user.
- Rollback: Vercel → promote previous deployment, or `git revert` and push.

## 7. Reflection (write this in your own words, 1 page max)
Answer honestly in 3 to 5 sentences each:
1. What was hardest, and why?
2. What would you do differently next time?
3. What surprised you?
