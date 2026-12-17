# Meterline — LLM Cost Optimizer

A runnable Next.js + TypeScript MVP for estimating monthly LLM workload spend, comparing lower-cost models in the same configured quality tier, capturing leads, and creating shareable reports.

## Run locally

**Requirements:** Node.js 20.9+ and npm.

```bash
npm install
cp .env.example .env.local
npm run dev
```

Open http://localhost:3000.

Run checks:

```bash
npm test
npm run build
```

## Features
- Plain-English workload intake with optional server-side OpenAI call and deterministic fallback.
- Editable provider/model, request, token and cache assumptions.
- Deterministic monthly cost calculator.
- Same-tier cheaper-model suggestion.
- Browser-local draft persistence.
- Lead capture to local `data/leads.json`; optional Resend email notification.
- Shareable report URL with Open Graph image metadata.
- Zod request validation, basic abuse controls and configurable daily AI budget guard.

## Important demo limitations
1. `lib/catalog.ts` contains **illustrative placeholder prices**, not verified live prices. Update it from provider pricing pages before presenting any estimate as commercially reliable.
2. Local JSON storage is suitable only for a single-process local demo. Use a managed database for deployment; the filesystem may be ephemeral on serverless platforms.
3. The in-memory rate limiter is only a local fallback. Configure Upstash Redis for multi-instance rate limiting.
4. The daily AI spend guard uses a local file and a conservative fixed reservation per intake. It is not a distributed, exact billing ledger. Use a transactional shared store and provider usage reconciliation before production.
5. Model quality tiers are a hand-configured heuristic, not a benchmark result. Validate recommendations against your own evaluation set.
6. Resend email is optional. Leads are saved even when email is not configured.

## Environment variables
See `.env.example`. No API key is required to run the project. Never expose provider keys in browser code.

## Project structure
- `app/` — pages and API routes
- `components/optimizer.tsx` — interactive UI
- `lib/cost-engine.ts` — deterministic calculator and recommendation policy
- `lib/intake.ts` — optional AI intake and deterministic fallback
- `lib/catalog.ts` — editable demo price catalog
- `tests/` — unit tests
- `data/` — local runtime JSON storage (not committed)

## Before submission
- Verify current model pricing and cite dated official sources in `PRICING_SOURCES.md`.
- Run tests/build and record actual results.
- Deploy to a persistent database + durable rate limiter.
- Add real user interview notes only after conducting interviews.
- Record actual build history and disclose AI assistance honestly.
