# PeakDay

A personal daily-readiness dashboard: push health metrics from your Apple Watch (via Shortcuts) or another tracker, and PeakDay turns them into a single "Peak Score" plus plain-English insights about how to spend your day.

## What problem does this solve?
Fitness apps show you dozens of numbers — steps, HRV, sleep stages, stress, screen time — but rarely tell you what to *do* with them. PeakDay collapses a day's worth of biometric and behavioral data into one composite score (Movement, Recovery, Focus, Vitals, and an overall Peak Score) and a short list of actionable insights, e.g. "HRV is low — avoid pushing hard today" or "You're in peak state — ideal for high-focus work." It's meant to answer one question at a glance: is today a push day or a recovery day?

## Tech Stack
- **Frontend/Framework:** Next.js 16 (App Router), React 19, TypeScript
- **Styling:** Tailwind CSS 4
- **Charts:** Recharts (hourly steps/heart rate/stress trends)
- **Icons:** lucide-react
- **Storage:** Vercel KV in production, with a JSON-file fallback (`.data/today.json`) for local dev — the same `readStore`/`writeStore` interface works in both environments
- **Deployment target:** Vercel (no live deployment is currently up for this project — see "Running Locally" below)

## Architecture
```
Apple Watch / Helix (Shortcuts automation)
        |
        v  POST /api/health   (x-api-key or ?key= auth, optional)
+--------------------------------------+
|  lib/storage.ts                       |
|  - Vercel KV on production (VERCEL=1) |
|  - local JSON file in dev              |
|  - auto-expires previous day's data    |
+--------------------------------------+
        |
        v  GET /api/metrics
+--------------------------------------+
|  lib/peak-score.ts                    |
|  computePeakScore(dailyMetrics)       |
|  -> Movement / Recovery / Focus /     |
|     Vitals / overall (weighted avg)   |
+--------------------------------------+
        |
        v
  React dashboard (app/page.tsx)
  polls /api/metrics every 60s, renders
  PeakRing, MetricCards, InsightCard,
  ScoreBreakdown, HourlyChart, SleepBreakdown
```
`/api/seed` populates demo data so the dashboard is explorable without a real device connected.

## Key Features
- **Peak Score engine** (`lib/peak-score.ts`): combines steps, sleep duration/quality, HRV, stress, phone usage/pickups, exercise/exertion, and blood oxygen into four sub-scores (Movement, Recovery, Focus, Vitals) and one overall score, each with its own weighting and a human-readable label ("Peak", "Strong", "Good", "Fair", "Low", "Rest").
- **Rule-based daily insights** (`components/InsightCard.tsx`): plain-English, prioritized suggestions generated from thresholds on HRV, sleep, stress, phone usage, and step progress — no LLM call, just fast, deterministic logic.
- **Single ingestion endpoint** (`POST /api/health`): accepts a flat JSON body of any subset of metric fields plus an optional hourly data point, so it can be driven by an Apple Shortcuts automation or any other JSON-capable source, with optional API-key auth via `PEAKDAY_API_KEY`.
- **Environment-aware storage**: the same storage interface transparently switches between Vercel KV (detected via the `VERCEL` env var) and a local JSON file, so the app runs identically in dev and production without extra config.
- **Live dashboard**: hourly trend charts, per-metric cards grouped by Movement/Recovery/Focus & Wellbeing/Vitals, sleep-stage breakdown, and a "Load demo data" button for exploring the UI without a connected device.

## Interesting Engineering Decisions
- **One storage interface, two backends:** `lib/storage.ts` picks Vercel KV or a local JSON file at runtime based on `process.env.VERCEL`, so the exact same `readStore`/`writeStore`/`patchMetrics` calls work whether you're running `next dev` locally or deployed on Vercel — no separate dev/prod code paths in the API routes.
- **Deterministic insights instead of an LLM call:** `InsightCard` generates its suggestions from simple, auditable threshold rules rather than sending the day's metrics to an LLM. For a small, fixed set of health signals this is faster, free, and fully explainable — every insight can be traced back to the exact condition that triggered it.
- **Composite score with explicit, tunable weights:** rather than a single opaque "wellness score," `computePeakScore` exposes the weight and raw detail behind every sub-score (e.g. Sleep is 60% duration-vs-480min-ideal + 40% reported quality), which makes the scoring logic auditable and easy to retune as more data sources get added.
- **Auto-expiring daily data:** `kvWrite` sets a TTL just past midnight so each day's KV entry cleans itself up automatically instead of accumulating stale records that need a separate cleanup job.

## Running Locally
```bash
git clone https://github.com/vinay23is/peakday.git
cd peakday
npm install
npm run dev
```
Open `http://localhost:3000`. Locally, data is persisted to `.data/today.json` instead of Vercel KV. Click "Load demo data" on the dashboard to explore it without pushing real metrics, or `POST` your own to `/api/health`:
```bash
curl -X POST http://localhost:3000/api/health \
  -H "Content-Type: application/json" \
  -d '{"steps": 6500, "stepGoal": 10000, "hrv": 55}'
```
Set `PEAKDAY_API_KEY` as an environment variable to require an `x-api-key` header (or `?key=` query param) on `/api/health` requests.

To deploy on Vercel, connect the repo and add a Vercel KV store — `lib/storage.ts` picks it up automatically via the `VERCEL` environment variable Vercel sets at build/runtime.
