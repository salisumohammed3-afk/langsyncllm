# Agent Context — LangSync

This file captures the full project history and context so any future agent can pick up where we left off. Last updated: 2026-04-11.

---

## Project Identity

- **Name:** LangSync — AI Brand Visibility Analytics
- **Package name:** `langsync-brand-visibility`
- **Repo:** [github.com/salisumohammed3-afk/langsyncllm](https://github.com/salisumohammed3-afk/langsyncllm)
- **Live URL:** [langsyncllm-beryl.vercel.app](https://langsyncllm-beryl.vercel.app)
- **Owner:** Sal (salisumohammed3-afk on GitHub)
- **Original author:** Ayka Musa (built the initial version; Sal took over and now maintains/deploys independently)

---

## What This Project Does

LangSync lets a user enter a brand name and website URL, then queries 5 AI platforms in parallel (ChatGPT, Perplexity, Google AI, DeepSeek, Claude) via OpenRouter, scores the brand's visibility on each, parses competitors from the responses, generates AI-powered insights via OpenAI, and displays everything in an interactive dashboard.

---

## Complete Development History

### Phase 1: Takeover & Initial Deployment

- Sal took over the project from a teammate (Ayka Musa) who built the initial version.
- Swapped all API keys to Sal's own accounts (OpenRouter, OpenAI).
- Set up Vercel deployment from scratch — the original teammate's Vercel project and keys were no longer accessible.
- Multiple Vercel deploy attempts failed ("Unexpected error", 0ms builds). Root cause: environment variables not set on the Vercel project, and stale project configurations.
- Resolution: Deleted and recreated the Vercel project fresh. Environment variables must be added in Vercel project settings, not just `.env.local`.

### Phase 2: Similar Companies Feature Evolution

The "Similar Companies" feature went through three iterations:

1. **CompanyEnrich API** — Original implementation. Worked but was limited.
2. **AI-Ark API** — Replaced CompanyEnrich. Results were poor quality and irrelevant.
3. **OpenAI-based discovery** (current) — Dropped AI-Ark entirely. Now uses GPT-4o-mini to generate 8 competitor candidates as structured JSON, infers brand country from TLD or candidate locations, sorts same-country first, returns top 4. This is in `lib/ocean.ts`.

### Phase 3: Reliability & Timeout Fixes

Major issues encountered and resolved:

- **OpenAI SDK bundling on Vercel** — The `openai` npm package caused silent failures in Vercel's serverless environment. All OpenAI calls were rewritten to use raw `fetch()` instead of the SDK. The `openai` package is still in `package.json` but is NOT imported anywhere.
- **60-second Vercel limit** — The analysis pipeline could exceed 60s. Fixed by: (a) running all 5 platform queries in parallel (15s timeout each), (b) running insights + competitor discovery in parallel as Phase 2 after platform analysis completes, (c) shorter prompts to reduce model response time.
- **AbortController timeouts** — Each OpenRouter call has a 15s AbortController timeout. Each OpenAI call also has 15s. The frontend has a ~55s client-side timeout.
- **Zero scores for major brands (e.g., BBC)** — The scoring algorithm was producing 0 for well-known brands. Fixed by adding a `MAJOR_BRANDS` set with calibrated floor (70) and ceiling (90) scores.
- **URL normalization** — Users typing "bbc.co.uk" without "https://" caused failures. Added automatic `https://` prepending for bare domains.

### Phase 4: Codebase Simplification

User requested a cleanup to make the codebase maintainable. Changes:

- Removed ~30% of source code (dead code, redundant files, unused components).
- Deleted: duplicate demo data files, standalone `SuggestedQueries` component (inlined into InsightsPanel), extra markdown setup docs, redundant `vercel.json` (Next.js defaults are sufficient), `store.ts` (Zustand was set up but never used).
- Simplified: `competitor-analysis.ts` (less regex), `scoring.ts` (clearer logic), `utils.ts`.
- Kept: `zustand`, `axios`, and `openai` packages in `package.json` even though they're unused in source. They don't affect the build but could be cleaned up.

### Phase 5: GitHub Setup & Push

- Created SSH key and authenticated with GitHub via `gh auth login` (device flow) and `ssh-add`.
- Created repo at `salisumohammed3-afk/langsyncllm`.
- Pushed all code. Excluded test screenshots from the commit.
- Fixed README to point to the correct GitHub URL (was pointing to Ayka's repo).

---

## Architecture Decisions & Rationale

| Decision | Rationale |
|----------|-----------|
| **Raw `fetch()` over OpenAI SDK** | The OpenAI npm SDK had silent failures on Vercel serverless. Raw fetch is more predictable and matches the OpenRouter pattern. |
| **OpenRouter for multi-model** | Single API key accesses GPT-4o-mini, Perplexity Sonar, Gemini Flash, DeepSeek Chat, and Claude Haiku. Simpler than managing 5 separate API accounts. |
| **Parallel Phase 1 + Phase 2** | Phase 1 (5 platform queries) runs in parallel. Phase 2 (insights + competitors) runs in parallel after Phase 1. Keeps total time within 60s. |
| **Regex-based competitor parsing** | LLM responses follow a predictable "Competitors Identified" format. Structured output would be more reliable but adds latency and complexity. The regex approach works well enough with the current prompt. |
| **Demo mode fallback** | The app should never show an error page. Missing keys → demo data. Failed API calls → demo data with a banner. Users always see something useful. |
| **No database** | Stateless design. Each analysis is a fresh API call. No persistence needed for the current use case. |
| **Single API route** | All complexity lives in `POST /api/analyze`. This keeps the architecture simple and debugging straightforward. |

---

## Known Issues & Technical Debt

1. **Unused dependencies** — `zustand`, `axios`, and `openai` are in `package.json` but not imported. Safe to remove.
2. **Stale `API_SETUP.md` reference** — The old README linked to `./API_SETUP.md` which doesn't exist. Removed in the latest README update.
3. **`openai` package vs raw fetch** — The SDK is a dependency but all actual OpenAI calls use `fetch`. Could remove the dependency.
4. **Image assets** — The UI references `/logo.png`, `/favicon/*`, and `/AILogos/*` in the `public/` folder. These binary assets may need to be restored from git if missing after a fresh clone (use `git restore` or `git checkout`).
5. **No automated tests** — No test suite exists. Browser testing was attempted via Playwright subagents but the environments lacked browser tools.
6. **ESLint config** — `eslint` and `eslint-config-next` are installed but there's no `.eslintrc` file. Next.js uses defaults when running `npm run lint`.
7. **Google Font double-load** — Inter is loaded via both `next/font` in `layout.tsx` and an `@import` in `globals.css`. One should be removed.

---

## Environment & Deployment

- **Hosting:** Vercel (Hobby plan or above for 60s function timeout)
- **Live URL:** `langsyncllm-beryl.vercel.app`
- **Branch:** `main` (single branch, deployed via Vercel git integration)
- **Required env vars:** `OPENROUTER_API_KEY` (required), `OPENAI_API_KEY` (optional but recommended)
- **Build command:** `next build` (Vercel default)
- **Framework preset:** Next.js (auto-detected by Vercel)

---

## Key Files to Understand

If you're picking this up, read these files in this order:

1. `app/api/analyze/route.ts` — The entire backend pipeline. Start here.
2. `lib/ai-analysis.ts` — Core orchestration: parallel queries, scoring, competitor aggregation.
3. `lib/openrouter.ts` — How we call 5 different AI models through one API.
4. `lib/scoring.ts` — Visibility score calculation and sentiment analysis.
5. `lib/openai.ts` — Insights generation (strengths, weaknesses, recommendations).
6. `lib/ocean.ts` — Similar company discovery via OpenAI.
7. `lib/competitor-analysis.ts` — Regex parsing of competitors from LLM output.
8. `components/BrandAnalysisForm.tsx` — Main form component that triggers analysis and manages state.
9. `components/AnalysisDashboard.tsx` — Report display orchestrator (largest component).

---

## User Preferences & Patterns

- Sal prefers **fixing root causes** over quick redeployments. Past frustration with "keep deploying without fixing the actual problem."
- Prefers a **"slick product"** — polished UI, reliable results, honest error states.
- Values **simplicity** — the codebase cleanup was driven by wanting maintainability over features.
- Uses **Vercel CLI** for deployment alongside git integration.
- Expects agents to **verify changes work** rather than just pushing code.
- GitHub workflow: pushes to `main` branch, Vercel auto-deploys from `main`.

---

## Conversation History (Cursor Chat Sessions)

### Session 1: [Deploy, keys, and AI-Ark era](e89a6511-688b-49de-af52-5a2f3c4c54ed)
- Took over from Ayka's project, swapped API keys
- Multiple Vercel deployment failures → delete and recreate project
- CompanyEnrich → AI-Ark → removed AI-Ark (poor quality)
- URL normalization for bare domains
- OpenRouter account/key setup
- Lazy OpenAI client to fix build failures
- BBC scoring issues (zero scores for major brands)

### Session 2: [Stabilization and simplification](a483d2bc-1876-468d-8a0a-126ac64167e8)
- Root cause analysis of timeout and reliability issues
- Replaced OpenAI SDK with raw `fetch()` — fixed silent failures on Vercel
- Parallelized Phase 2 (insights + competitors)
- Major codebase cleanup (~30% reduction)
- GitHub repo creation and first push
- Verified deployment at `langsyncllm-beryl.vercel.app`
- Per-platform timeouts, error handling improvements
- Major-brand scoring calibration

### Session 3: [Git status and README](1d2e1b85-0e86-42ed-873a-b89f91cfcff5)
- Confirmed everything pushed to `origin/main`
- Latest commit: `60d3680` — "Simplify codebase and fix API reliability"
- Created comprehensive README and this AGENTS.md file

---

## What Comes Next (Potential Future Work)

These are areas that were discussed or implied but not yet implemented:

- **Automated testing** — No tests exist. Playwright E2E tests were attempted but blocked by tooling.
- **Remove unused dependencies** — `zustand`, `axios`, `openai` package.
- **Structured LLM output** — Replace regex competitor parsing with JSON-mode or function-calling for more reliable extraction.
- **Persistent results** — Add a database to store past analyses and show trends over time.
- **User accounts** — Currently stateless; no login or saved analyses.
- **Rate limiting** — No rate limiting on the API route currently.
- **Caching** — Could cache recent analyses to reduce API costs and improve speed.
