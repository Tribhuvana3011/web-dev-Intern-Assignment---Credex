import { workloadSchema } from "./schema";
import type { Workload } from "./types";

/** Deterministic fallback parser: extracts simple quantities and maps intent to a starter workload. */
export function parseWorkload(prompt: string): Workload {
  const lower = prompt.toLowerCase();
  const requestsMatch = lower.match(/([\d,.]+)\s*(?:requests?|calls?)\s*(?:per|\/)\s*month/);
  const inputMatch = lower.match(/([\d,.]+)\s*(?:input\s*)?tokens?\s*(?:in|input)/);
  const outputMatch = lower.match(/([\d,.]+)\s*(?:output\s*)?tokens?\s*(?:out|output)/);
  const number = (s?: string, fallback = 100_000) => s ? Math.max(1, Math.floor(Number(s.replace(/,/g, "")))) : fallback;
  const provider = lower.includes("anthropic") || lower.includes("claude") ? "Anthropic"
    : lower.includes("google") || lower.includes("gemini") ? "Google" : "OpenAI";
  const model = provider === "Anthropic" ? "claude-3-5-haiku"
    : provider === "Google" ? "gemini-2.0-flash" : "gpt-4o-mini";
  const candidate = {
    name: "Estimated workload",
    lines: [{
      id: "line-1", name: "Primary AI workload", provider, model,
      monthlyRequests: number(requestsMatch?.[1], 100_000),
      inputTokens: number(inputMatch?.[1], 1200),
      outputTokens: number(outputMatch?.[1], 400),
      cacheHitRate: lower.includes("cache") ? 0.2 : 0
    }]
  };
  return workloadSchema.parse(candidate) as Workload;
}
export async function createIntake(prompt: string): Promise<{ workload: Workload; source: "ai" | "fallback"; note?: string }> {
  if (!process.env.OPENAI_API_KEY) return { workload: parseWorkload(prompt), source: "fallback" };
  try {
    const response = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: { Authorization: `Bearer ${process.env.OPENAI_API_KEY}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        model: process.env.OPENAI_MODEL || "gpt-4o-mini",
        temperature: 0,
        response_format: { type: "json_object" },
        messages: [
          { role: "system", content: "Convert the user's AI workload description into JSON with shape {name:string,lines:[{id,name,provider,model,monthlyRequests,inputTokens,outputTokens,cacheHitRate}]}. provider must be OpenAI, Anthropic, or Google. Choose a model from: gpt-4o-mini, gpt-4o, claude-3-5-haiku, claude-3-7-sonnet, gemini-2.0-flash, gemini-2.5-pro. Infer cautiously; use reasonable defaults when absent. Return JSON only." },
          { role: "user", content: prompt }
        ]
      })
    });
    if (!response.ok) throw new Error(`AI provider returned ${response.status}`);
    const json = await response.json();
    const content = json.choices?.[0]?.message?.content;
    if (!content) throw new Error("Empty AI response");
    const workload = workloadSchema.parse(JSON.parse(content)) as Workload;
    return { workload, source: "ai" };
  } catch (error) {
    return { workload: parseWorkload(prompt), source: "fallback",
      note: error instanceof Error ? error.message : "AI intake unavailable; deterministic fallback used." };
  }
}