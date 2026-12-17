# AI intake prompt

The server-side intake prompt asks the model to convert a plain-English workload into a JSON workload object. It restricts providers and model names to the supported catalog and asks for cautious inference.

All AI output is validated with `workloadSchema`. If the provider call fails or the JSON is invalid, a deterministic fallback parser is used. Never trust model output as executable code or as a pricing source.