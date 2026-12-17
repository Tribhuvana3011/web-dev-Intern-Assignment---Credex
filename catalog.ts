import type { ModelPrice } from "./types";

/**
 * DEMO PRICE CATALOG.
 * Values are illustrative placeholders in USD per 1M tokens, not live quotes.
 * Verify provider pricing and update this file before making business decisions.
 */
export const MODEL_CATALOG: ModelPrice[] = [
  { provider: "OpenAI", model: "gpt-4o-mini", inputPerMillion: 0.15, outputPerMillion: 0.60, cachedInputPerMillion: 0.075, qualityTier: "budget" },
  { provider: "OpenAI", model: "gpt-4o", inputPerMillion: 2.50, outputPerMillion: 10.00, cachedInputPerMillion: 1.25, qualityTier: "premium" },
  { provider: "Anthropic", model: "claude-3-5-haiku", inputPerMillion: 0.80, outputPerMillion: 4.00, qualityTier: "budget" },
  { provider: "Anthropic", model: "claude-3-7-sonnet", inputPerMillion: 3.00, outputPerMillion: 15.00, qualityTier: "balanced" },
  { provider: "Google", model: "gemini-2.0-flash", inputPerMillion: 0.10, outputPerMillion: 0.40, cachedInputPerMillion: 0.025, qualityTier: "budget" },
  { provider: "Google", model: "gemini-2.5-pro", inputPerMillion: 1.25, outputPerMillion: 10.00, qualityTier: "premium" }
];
export function findPrice(provider: string, model: string) {
  return MODEL_CATALOG.find(p => p.provider === provider && p.model === model);
}