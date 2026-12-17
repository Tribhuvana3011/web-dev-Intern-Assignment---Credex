# Test plan

Automated unit tests in `tests/cost-engine.test.ts` cover:
1. Positive baseline calculation.
2. Savings are never negative.
3. Cached input discount changes cost.
4. Cost scales linearly with request count.
5. Unknown models are rejected.
6. Schema validation accepts valid workloads and rejects invalid cache rates.
7. Deterministic fallback parser returns a valid workload.
8. Savings percentage is non-negative.

Run `npm test`. Add integration tests for rate limits, lead persistence, email failure handling, share-link persistence, and AI budget concurrency before production.