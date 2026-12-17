import { promises as fs } from "node:fs";
import path from "node:path";
const dataDir = path.join(process.cwd(), "data");
const leadsFile = path.join(dataDir, "leads.json");
export async function saveLead(lead: Record<string, unknown>) {
  await fs.mkdir(dataDir, { recursive: true });
  let leads: Record<string, unknown>[] = [];
  try { leads = JSON.parse(await fs.readFile(leadsFile, "utf8")); } catch { /* first run */ }
  leads.push({ ...lead, createdAt: new Date().toISOString() });
  await fs.writeFile(leadsFile, JSON.stringify(leads, null, 2), { mode: 0o600 });
}
export async function saveShare(id: string, payload: unknown) {
  await fs.mkdir(dataDir, { recursive: true });
  const file = path.join(dataDir, `share-${id}.json`);
  await fs.writeFile(file, JSON.stringify(payload, null, 2), { mode: 0o600 });
}
export async function readShare(id: string) {
  const file = path.join(dataDir, `share-${id}.json`);
  return JSON.parse(await fs.readFile(file, "utf8"));
}