# Model tiers

The demo assigns simple editable tiers in `lib/catalog.ts`:
- `budget`
- `balanced`
- `premium`

These labels are heuristic metadata used to constrain recommendations. They are not an independent quality benchmark. Before production, define representative evaluation tasks, measure task success/latency/safety, and document why models are considered comparable.