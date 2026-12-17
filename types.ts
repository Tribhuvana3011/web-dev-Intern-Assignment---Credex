export type Provider = "OpenAI" | "Anthropic" | "Google";
export type WorkloadLine = {
  id: string;
  name: string;
  provider: Provider;
  model: string;
  monthlyRequests: number;
  inputTokens: number;
  outputTokens: number;
  cacheHitRate: number;
  description?: string;
};
export type Workload = { name: string; lines: WorkloadLine[] };
export type ModelPrice = {
  provider: Provider; model: string;
  inputPerMillion: number; outputPerMillion: number;
  cachedInputPerMillion?: number;
  qualityTier: "budget" | "balanced" | "premium";
};
export type ModelEstimate = {
  provider: Provider; model: string; monthlyCost: number;
  inputCost: number; outputCost: number; qualityTier: string;
};
export type Optimization = {
  baseline: ModelEstimate[];
  recommendations: ModelEstimate[];
  baselineTotal: number;
  optimizedTotal: number;
  monthlySavings: number;
  savingsPercent: number;
  assumptions: string[];
};