# LangSync — AI Brand Visibility Analytics

LangSync analyzes how your brand appears across major AI assistants (ChatGPT, Perplexity, Google AI, DeepSeek, Claude). It queries each platform in parallel, scores your visibility, identifies competitors, measures sentiment, and generates actionable recommendations — all from a single brand name and website URL.

**Live:** [langsyncllm-beryl.vercel.app](https://langsyncllm-beryl.vercel.app)
**Repo:** [github.com/salisumohammed3-afk/langsyncllm](https://github.com/salisumohammed3-afk/langsyncllm)

---

## Table of Contents

- [What It Does](#what-it-does)
- [How It Works](#how-it-works)
- [Architecture](#architecture)
- [Tech Stack](#tech-stack)
- [Project Structure](#project-structure)
- [Getting Started](#getting-started)
- [Environment Variables](#environment-variables)
- [API Reference](#api-reference)
- [Key Algorithms](#key-algorithms)
- [Demo Mode](#demo-mode)
- [Deployment](#deployment)
- [Troubleshooting](#troubleshooting)
- [Contributing](#contributing)

---

## What It Does

1. **Multi-Platform Analysis** — Queries 5 AI platforms simultaneously through OpenRouter to see how each one describes your brand.
2. **Visibility Scoring (0–100)** — Each platform response is scored based on brand mentions, prominence, context depth, and sentiment. Major global brands get calibrated floors/ceilings to stay realistic.
3. **Competitor Detection** — Parses each AI response for competitor names and URLs, merges them across platforms, and calculates share-of-voice percentages.
4. **Similar Companies Discovery** — Uses OpenAI to identify your top 4 direct competitors with company details, prioritizing same-country results.
5. **Sentiment Analysis** — Rule-based sentence-level sentiment (positive/neutral/negative/mixed) for every brand mention.
6. **AI-Powered Insights** — OpenAI generates structured recommendations: strengths, weaknesses, opportunities, immediate actions, long-term strategy, content strategy, and platform-specific tips.
7. **Interactive Report** — Beautiful dashboard with Recharts bar charts, competitor grids with favicons, sentiment displays, and copy-to-clipboard suggested queries.

---

## How It Works

### Data Flow (step by step)

```
User enters brand name + website URL
        │
        ▼
POST /api/analyze
        │
        ├─── Phase 1: Platform Analysis (parallel)
        │    ├── OpenRouter → ChatGPT (gpt-4o-mini)
        │    ├── OpenRouter → Perplexity (sonar)
        │    ├── OpenRouter → Google AI (gemini-2.0-flash)
        │    ├── OpenRouter → DeepSeek (deepseek-chat)
        │    └── OpenRouter → Claude (claude-3-haiku)
        │    Each model receives the same structured prompt asking for:
        │      • Share of Voice percentage
        │      • 5-8 competitors with URLs
        │      • Market position summary
        │
        ├─── Scoring & Parsing (per platform)
        │    ├── calculateVisibilityScore() — extract explicit %, or fall back to heuristics
        │    ├── extractCompetitors() — regex parse "Competitors Identified" sections
        │    └── analyzeSentiment() — keyword-based sentence analysis
        │
        ├─── Aggregation
        │    └── aggregateCompetitors() — merge across platforms, deduplicate, normalize share-of-voice
        │
        └─── Phase 2: Enrichment (parallel, after Phase 1)
             ├── OpenAI → generateInsights() — structured JSON recommendations
             └── OpenAI → discoverCompetitors() — top 4 similar companies
                          │
                          ▼
                  JSON response → Client renders AnalysisDashboard
```

### Timeout Budget

- **Vercel function limit:** 60 seconds (`maxDuration = 60`)
- **Per-platform OpenRouter call:** 15 seconds (AbortController)
- **OpenAI calls (insights + competitors):** 15 seconds each
- **Client-side fetch timeout:** ~55 seconds
- Phase 1 runs all 5 models in parallel, so worst case is 15s (not 75s)
- Phase 2 runs insights + competitors in parallel after Phase 1

---

## Architecture

### Single-Page App + Single API Route

LangSync is intentionally simple: one page (`/`) and one API route (`POST /api/analyze`). The complexity lives in the backend analysis pipeline, not in routing.

```
app/
├── page.tsx              ← Single page: Header + Hero + BrandAnalysisForm
├── layout.tsx            ← Root layout with metadata, fonts, QueryClientProvider
├── providers.tsx         ← TanStack React Query provider
├── globals.css           ← Tailwind + custom animations
└── api/analyze/
    └── route.ts          ← The entire backend pipeline

components/
├── BrandAnalysisForm.tsx ← Form input + fetch + state management + loading → dashboard
├── AnalysisDashboard.tsx ← Orchestrates all report sections
├── VisibilityScoreCard   ← Overall score circle + summary
├── PlatformAnalysis      ← Recharts bar chart + per-platform cards
├── SentimentDisplay      ← Aggregated + per-platform sentiment
├── CompetitorGrid        ← Pie chart + competitor cards with favicons
├── SimilarCompanies      ← Top 4 competitors from OpenAI discovery
├── InsightsPanel         ← Strengths/weaknesses/recommendations + suggested queries
├── LoadingProgress       ← Animated progress bar during analysis
├── Header.tsx            ← Navigation bar with logo
└── Hero.tsx              ← Landing hero section with CTA

lib/
├── openrouter.ts         ← OpenRouter API client (fetch + AbortController)
├── ai-analysis.ts        ← Orchestrates platform queries, scoring, competitor aggregation
├── scoring.ts            ← Visibility score calculation + sentiment analysis
├── competitor-analysis.ts← Regex parsing of competitor sections from LLM output
├── openai.ts             ← Insights generation via OpenAI (raw fetch, not SDK)
├── ocean.ts              ← Similar company discovery via OpenAI
├── demo-data.ts          ← Full fake dataset for demo/fallback mode
└── utils.ts              ← cn() helper (clsx + tailwind-merge)
```

---

## Tech Stack

| Layer | Technology | Purpose |
|-------|-----------|---------|
| Framework | **Next.js 14** (App Router) | Server-side rendering, API routes |
| Language | **TypeScript** | Type safety throughout |
| Styling | **Tailwind CSS** + PostCSS | Utility-first styling |
| Animations | **Framer Motion** | Page transitions, loading states |
| Charts | **Recharts** | Bar charts, pie charts in the report |
| Icons | **Lucide React** | UI iconography |
| Data Fetching | **TanStack React Query** | Client-side cache and fetch management |
| AI (Multi-model) | **OpenRouter API** | Routes requests to GPT-4o-mini, Perplexity Sonar, Gemini Flash, DeepSeek Chat, Claude Haiku |
| AI (Insights) | **OpenAI API** (raw fetch) | Generates structured insights and competitor discovery |
| Utilities | **clsx** + **tailwind-merge** | Conditional classname merging |
| Deployment | **Vercel** | Serverless hosting with 60s function timeout |

### Models Used

| Platform Label | OpenRouter Model ID | Timeout |
|---------------|-------------------|---------|
| ChatGPT | `openai/gpt-4o-mini` | 15s |
| Perplexity | `perplexity/sonar` | 15s |
| Google AI | `google/gemini-2.0-flash-001` | 15s |
| DeepSeek | `deepseek/deepseek-chat` | 15s |
| Claude | `anthropic/claude-3-haiku` | 15s |
| Insights & Competitors | `gpt-4o-mini` (direct OpenAI) | 15s each |

---

## Project Structure

```
langsyncllm/
├── app/
│   ├── api/analyze/route.ts    # POST /api/analyze — the entire backend
│   ├── globals.css             # Tailwind base + custom animations
│   ├── layout.tsx              # Root layout, metadata, fonts
│   ├── page.tsx                # Home page composition
│   └── providers.tsx           # React Query provider
├── components/
│   ├── AnalysisDashboard.tsx   # Report orchestrator (894 lines)
│   ├── BrandAnalysisForm.tsx   # Form + fetch + state (280 lines)
│   ├── CompetitorGrid.tsx      # Competitor visualization
│   ├── Header.tsx              # Top navigation
│   ├── Hero.tsx                # Landing section
│   ├── InsightsPanel.tsx       # AI recommendations
│   ├── LoadingProgress.tsx     # Progress animation
│   ├── PlatformAnalysis.tsx    # Per-platform scores + chart
│   ├── SentimentDisplay.tsx    # Sentiment breakdown
│   ├── SimilarCompanies.tsx    # Top competitors cards
│   └── VisibilityScoreCard.tsx # Overall score display
├── lib/
│   ├── ai-analysis.ts         # Core analysis pipeline
│   ├── competitor-analysis.ts  # Competitor parsing
│   ├── demo-data.ts           # Demo/fallback data
│   ├── ocean.ts               # Similar company discovery
│   ├── openai.ts              # Insights generation
│   ├── openrouter.ts          # Multi-model API client
│   ├── scoring.ts             # Visibility + sentiment scoring
│   └── utils.ts               # Utility functions
├── public/                     # Static assets (logo, favicons)
├── .env.local                  # API keys (not committed)
├── .gitignore
├── next.config.js              # Image remote patterns
├── package.json
├── tailwind.config.js          # Theme customization
├── tsconfig.json               # TypeScript config with @/* alias
└── postcss.config.js
```

---

## Getting Started

### Prerequisites

- **Node.js 18+** and npm
- **OpenRouter API key** (required for live analysis)
- **OpenAI API key** (optional — enables insights and competitor discovery)

### Installation

```bash
# Clone the repository
git clone https://github.com/salisumohammed3-afk/langsyncllm.git
cd langsyncllm

# Install dependencies
npm install

# Create environment file
cp .env.example .env.local
# Edit .env.local with your API keys

# Start development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) to see the app.

### Scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Start development server (port 3000) |
| `npm run build` | Production build |
| `npm run start` | Start production server |
| `npm run lint` | Run ESLint |

---

## Environment Variables

| Variable | Required | Description |
|----------|----------|-------------|
| `OPENROUTER_API_KEY` | **Yes** | Your OpenRouter API key. Without it, the app serves demo data. Get one at [openrouter.ai](https://openrouter.ai/) |
| `OPENAI_API_KEY` | No | Your OpenAI API key. Enables AI-powered insights and similar company discovery. Without it, fallback insights are generated and competitor discovery is skipped. Get one at [platform.openai.com](https://platform.openai.com/) |

Create a `.env.local` file in the project root:

```env
OPENROUTER_API_KEY=sk-or-v1-your-key-here
OPENAI_API_KEY=sk-your-openai-key-here
```

---

## API Reference

### `POST /api/analyze`

Analyzes a brand's visibility across AI platforms.

**Request Body:**

```json
{
  "brandName": "Nike",
  "websiteUrl": "nike.com"
}
```

Both fields are required. Bare domains (without `https://`) are automatically normalized.

**Success Response (`200`):**

```json
{
  "success": true,
  "data": {
    "overallScore": 78,
    "platforms": [
      {
        "platform": "chatgpt",
        "content": "...",
        "visibilityScore": {
          "totalScore": 82,
          "brandMentions": 6,
          "urlMentions": 1,
          "firstMentionPosition": 0,
          "contextQuality": "detailed",
          "sentiment": {
            "overall": "positive",
            "positiveCount": 5,
            "neutralCount": 2,
            "negativeCount": 0,
            "confidence": 0.85
          },
          "breakdown": {
            "mentionScore": 45,
            "contextScore": 20,
            "prominenceScore": 15,
            "detailScore": 8
          }
        },
        "competitors": [...]
      }
    ],
    "allCompetitors": [...],
    "insights": {
      "summary": "...",
      "visibilityAnalysis": { "strengths": [...], "weaknesses": [...], "opportunities": [...] },
      "recommendations": { "immediate": [...], "longTerm": [...], "contentStrategy": [...] },
      "competitivePositioning": "...",
      "improvedQueries": [...],
      "platformSpecificInsights": { "chatgpt": "...", "perplexity": "...", "google_ai": "..." }
    },
    "similarCompanies": [
      {
        "name": "Adidas",
        "domain": "adidas.com",
        "description": "...",
        "industry": "Sportswear",
        "companySize": "50,000+",
        "employeeCount": 59000,
        "location": "Herzogenaurach, Germany",
        "relevance": "Direct competitor in athletic footwear and apparel"
      }
    ],
    "timestamp": "2026-04-11T12:00:00.000Z"
  }
}
```

**Demo Response** (when `OPENROUTER_API_KEY` is missing):

```json
{
  "success": true,
  "demo": true,
  "data": { ... }
}
```

**Fallback Response** (when API calls fail at runtime):

```json
{
  "success": true,
  "demo": true,
  "fallback": true,
  "data": { ... }
}
```

### `GET /api/analyze`

Returns a simple status message. Useful for health checks.

```json
{ "message": "Brand analysis API endpoint" }
```

---

## Key Algorithms

### Visibility Scoring (`lib/scoring.ts`)

Two-path scoring:

1. **Explicit extraction** — If the LLM response contains "Share of Voice: XX%", that percentage is used directly (with guardrails: major brands get a 70 floor, non-major brands are capped at 65 via heuristic path).
2. **Heuristic fallback** — When no explicit percentage is found:
   - **Mention score** (0–60): `brandMentions × 10 + urlMentions × 5`
   - **Context score** (0–25): Based on response length relative to 2000 chars
   - **Prominence score** (0–15): Based on where the brand first appears in the text
   - **Detail score** (0–10): Counts topic indicators (features, pricing, founded, industry, competitors)

Major brands (Amazon, Google, BBC, Nike, etc.) get a minimum score of 70 and a cap of 90. Non-major brands cap at 65 via heuristic.

### Competitor Parsing (`lib/competitor-analysis.ts`)

Regex-based extraction from the "Competitors Identified" section of each LLM response:

1. Looks for section headers via multiple patterns (`**Competitors Identified**:`, `### Competitors Identified`, etc.)
2. Parses lines matching `Name - https://url` or `Name - domain.com`
3. Validates URLs, deduplicates by name, counts mentions in full text
4. Returns up to 10 competitors sorted by mention count

### Competitor Aggregation (`lib/ai-analysis.ts`)

Merges competitors across all 5 platforms:

- Deduplicates by lowercase name
- Accumulates mentions and platform lists
- Takes max visibility score across platforms
- Filters noise (requires 2+ mentions to be "relevant")
- Calculates share-of-voice with min/max guardrails and platform-presence boosts
- Normalizes total to ≤85% (leaves room for "Others")

### Sentiment Analysis (`lib/scoring.ts`)

Sentence-level keyword matching:

- Splits content by sentence boundaries (`.!?`)
- Only analyzes sentences containing the brand name
- Counts positive keywords (excellent, innovative, trusted, etc.)
- Counts negative keywords (poor, unreliable, expensive, etc.)
- Counts neutral keywords (available, offers, provides, etc.)
- Overall = positive if >60% positive words, negative if >60% negative, mixed if both present

### Similar Company Discovery (`lib/ocean.ts`)

- Sends brand + domain + competitor hints to OpenAI `gpt-4o-mini`
- Requests exactly 8 candidates as structured JSON
- Infers brand's country from TLD or candidate locations
- Sorts same-country candidates first
- Returns top 4

---

## Demo Mode

The app gracefully degrades when API keys are missing:

| Condition | Behavior |
|-----------|----------|
| No `OPENROUTER_API_KEY` | Immediate demo data response (`demo: true`) |
| `OPENROUTER_API_KEY` set but calls fail | Fallback to demo data (`demo: true, fallback: true`) |
| No `OPENAI_API_KEY` | Fallback insights generated locally, competitor discovery skipped |
| `OPENAI_API_KEY` set but calls fail | Same graceful fallback |

The frontend shows a subtle banner when viewing demo or fallback data.

---

## Deployment

### Vercel (Recommended)

1. Push to GitHub (already set up at `salisumohammed3-afk/langsyncllm`)
2. Import the repo in [Vercel](https://vercel.com)
3. Add environment variables:
   - `OPENROUTER_API_KEY` (required)
   - `OPENAI_API_KEY` (recommended)
4. Deploy

The app uses `maxDuration = 60` which requires at least a Vercel Hobby plan.

**Important:** The `next.config.js` allows remote images from Google Favicons, Yandex Favicons, and DuckDuckGo Icons for competitor logos.

### Manual Deployment

```bash
npm run build
npm run start
```

Ensure environment variables are set in your hosting environment.

---

## Troubleshooting

| Problem | Cause | Fix |
|---------|-------|-----|
| All scores show 0 | OpenRouter key invalid or expired | Check `OPENROUTER_API_KEY`, ensure credits are loaded |
| Insights look generic | OpenAI key missing or invalid | Set `OPENAI_API_KEY` for real insights |
| "Demo data" banner appears | Missing `OPENROUTER_API_KEY` | Add the key to `.env.local` or Vercel env vars |
| Request times out | One or more models slow to respond | Models have 15s individual timeouts; function has 60s total |
| No similar companies | Missing `OPENAI_API_KEY` | This feature requires OpenAI; add the key |
| Build fails on Vercel | Missing env vars at build time | Ensure keys are set in Vercel project settings |
| Competitor logos missing | Favicon service unreachable | Google Favicons is used by default; no action needed |

---

## Contributing

This is a private project. For questions or issues, open an issue on the GitHub repository.

---

## License

Private and proprietary.
