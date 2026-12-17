import { z } from "zod";
export const lineSchema = z.object({
  id: z.string().min(1).max(60).default("line-1"),
  name: z.string().min(1).max(80),
  provider: z.enum(["OpenAI", "Anthropic", "Google"]),
  model: z.string().min(1).max(80),
  monthlyRequests: z.number().int().min(1).max(100_000_000),
  inputTokens: z.number().int().min(1).max(2_000_000),
  outputTokens: z.number().int().min(1).max(2_000_000),
  cacheHitRate: z.number().min(0).max(0.95).default(0)
});
export const workloadSchema = z.object({
  name: z.string().min(1).max(100).default("My AI workload"),
  lines: z.array(lineSchema).min(1).max(20)
});
export type WorkloadInput = z.infer<typeof workloadSchema>;
export const intakeSchema = z.object({
  prompt: z.string().min(10).max(2000)
});
export const leadSchema = z.object({
  name: z.string().min(2).max(100),
  email: z.string().email().max(200),
  company: z.string().max(120).optional().default(""),
  workload: workloadSchema,
  shareId: z.string().max(80).optional()
});