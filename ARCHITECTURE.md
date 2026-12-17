# Architecture

```text
Browser (Next.js client)
  |-- localStorage draft
  |-- POST /api/intake --> Zod --> optional OpenAI (server-only) --> validated workload
  |                                \--> deterministic fallback
  |-- deterministic cost engine (same-tier comparison)
  |-- POST /api/leads --> validation --> local JSON --> optional Resend
  |-- POST /api/share --> validation --> local JSON --> /share/[id]
```

## Decisions
- TypeScript and Zod enforce input contracts.
- Cost calculations are deterministic and separate from AI parsing.
- AI output is treated as untrusted input and validated before use.
- The model catalog is explicit and replaceable.
- No provider key is sent to the browser.
- The demo stores leads and share payloads as local JSON. Production requires managed persistence.
- Upstash REST is supported for shared rate limiting; local in-memory fallback is not durable.
