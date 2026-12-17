import { MODEL_CATALOG, findPrice } from "./catalog";
import type { ModelEstimate, Optimization, Workload, WorkloadLine } from "./types";

function estimateLine(line: WorkloadLine): ModelEstimate {
  const price = findPrice(line.provider, line.model);
  if (!price) throw new Error(`No price configured for ${line.provider}/${line.model}`);
  const totalInput = line.monthlyRequests * line.inputTokens;
  const cachedInput = totalInput * line.cacheHitRate;
  const uncachedInput = totalInput - cachedInput;
  const inputCost = (uncachedInput * price.inputPerMillion +
    cachedInput * (price.cachedInputPerMillion ?? price.inputPerMillion)) / 1_000_000;
  const outputCost = (line.monthlyRequests * line.outputTokens * price.outputPerMillion) / 1_000_000;
  return { provider: line.provider, model: line.model, monthlyCost: inputCost + outputCost,
    inputCost, outputCost, qualityTier: price.qualityTier };
}
function chooseCheaperComparable(line: WorkloadLine): WorkloadLine {
  const current = findPrice(line.provider, line.model);
  if (!current) return line;
  const options = MODEL_CATALOG.filter(p => p.qualityTier === current.qualityTier);
  const cheapest = options.reduce((best, p) =>
    p.inputPerMillion + p.outputPerMillion < best.inputPerMillion + best.outputPerMillion ? p : best, options[0]);
  return { ...line, provider: cheapest.provider, model: cheapest.model };
}
export function optimize(workload: Workload): Optimization {
  const baseline = workload.lines.map(estimateLine);
  // Conservative deterministic policy: only recommend a lower-cost model in the same quality tier.
  const recommendations = workload.lines.map(line => estimateLine(chooseCheaperComparable(line)));
  const baselineTotal = baseline.reduce((s, x) => s + x.monthlyCost, 0);
  const optimizedTotal = recommendations.reduce((s, x) => s + x.monthlyCost, 0);
  const monthlySavings = Math.max(0, baselineTotal - optimizedTotal);
  return {
    baseline, recommendations, baselineTotal, optimizedTotal, monthlySavings,
    savingsPercent: baselineTotal > 0 ? monthlySavings / baselineTotal * 100 : 0,
    assumptions: [
      "Token counts and monthly request volume are supplied estimates.",
      "Cached-input discount is applied only to the configured cache-hit share.",
      "Recommendations compare models within the same configured quality tier; validate quality with your own eval set.",
      "Catalog prices are illustrative demo values. Verify provider pricing before using this estimate commercially."
    ]
  };
}