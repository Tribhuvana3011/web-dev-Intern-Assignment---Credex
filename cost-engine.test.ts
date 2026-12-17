import { describe, it, expect } from "vitest";
import { optimize } from "@/lib/cost-engine";
import { parseWorkload } from "@/lib/intake";
import { workloadSchema } from "@/lib/schema";
const base = { name: "Test", lines: [{ id: "1", name: "API", provider: "OpenAI" as const, model: "gpt-4o", monthlyRequests: 1000, inputTokens: 1000, outputTokens: 500, cacheHitRate: 0 }] };
describe("cost engine", () => {
  it("calculates a positive baseline", () => { expect(optimize(base).baselineTotal).toBeGreaterThan(0); });
  it("returns savings no lower than zero", () => { expect(optimize(base).monthlySavings).toBeGreaterThanOrEqual(0); });
  it("applies cached input pricing", () => {
    const a = optimize(base).baselineTotal;
    const b = optimize({ ...base, lines: [{ ...base.lines[0], cacheHitRate: .5 }] }).baselineTotal;
    expect(b).toBeLessThan(a);
  });
  it("scales linearly with request count", () => {
    const a = optimize(base).baselineTotal;
    const b = optimize({ ...base, lines: [{ ...base.lines[0], monthlyRequests: 2000 }] }).baselineTotal;
    expect(b).toBeCloseTo(a * 2, 8);
  });
  it("rejects unknown model prices", () => {
    expect(() => optimize({ ...base, lines: [{ ...base.lines[0], model: "unknown" }] })).toThrow();
  });
  it("validates provider and numeric bounds", () => {
    expect(workloadSchema.safeParse(base).success).toBe(true);
    expect(workloadSchema.safeParse({ ...base, lines: [{ ...base.lines[0], cacheHitRate: 2 }] }).success).toBe(false);
  });
  it("fallback parser creates a valid workload", () => {
    expect(workloadSchema.safeParse(parseWorkload("100000 requests per month, 1000 input tokens, 400 output tokens using Google")).success).toBe(true);
  });
  it("does not produce negative savings percent", () => { expect(optimize(base).savingsPercent).toBeGreaterThanOrEqual(0); });
});