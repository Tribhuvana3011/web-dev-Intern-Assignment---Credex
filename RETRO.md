# Retrospective

## What works
- Calculation logic is isolated from AI parsing, so cost estimates remain deterministic.
- Invalid model output is rejected by Zod.
- The application can run without any API keys.

## Known gaps
- Demo prices and quality tiers need verification.
- Local JSON persistence is not suitable for multi-instance production.
- Daily budget accounting is local-demo only, not a distributed financial control.
- The recommendation policy is intentionally conservative and does not yet include workload-specific quality evaluation.

## AI/tooling disclosure
This starter project was generated with AI assistance. The author must review, understand, test, and modify the implementation and accurately disclose any assistance according to the assignment rules.

## What I would improve next
- Replace JSON files with PostgreSQL/Supabase.
- Add a durable distributed rate limiter and transactional spend ledger.
- Add a benchmark/evaluation workflow and pricing update provenance.
- Add accessibility, performance, and security testing.