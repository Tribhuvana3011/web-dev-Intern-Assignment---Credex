import { promises as fs } from "node:fs";
import path from "node:path";
const file = path.join(process.cwd(), "data", "llm-spend.json");
export async function reserveLlmBudget(estimatedUsd: number) {
  const cap = Number(process.env.DAILY_LLM_BUDGET_USD || 5);
  await fs.mkdir(path.dirname(file), { recursive: true });
  const day = new Date().toISOString().slice(0, 10);
  let state: { day: string; spent: number } = { day, spent: 0 };
  try { state = JSON.parse(await fs.readFile(file, "utf8")); } catch { /* initialize */ }
  if (state.day !== day) state = { day, spent: 0 };
  if (state.spent + estimatedUsd > cap) return false;
  state.spent += estimatedUsd;
  await fs.writeFile(file, JSON.stringify(state), { mode: 0o600 });
  return true;
}