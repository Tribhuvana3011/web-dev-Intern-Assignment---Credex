import { NextResponse } from "next/server";
import { randomUUID } from "node:crypto";
import { workloadSchema } from "@/lib/schema";
import { saveShare } from "@/lib/storage";
import { getClientKey, rateLimit } from "@/lib/rate-limit";
import { optimize } from "@/lib/cost-engine";
export const runtime = "nodejs";
export async function POST(request: Request) {
  if (!await rateLimit(`share:${getClientKey(request)}`, 15)) return NextResponse.json({ error: "Rate limit reached." }, { status: 429 });
  const body = await request.json().catch(() => null);
  const parsed = workloadSchema.safeParse(body?.workload);
  if (!parsed.success) return NextResponse.json({ error: "Invalid workload." }, { status: 400 });
  try { optimize(parsed.data); } catch (e) { return NextResponse.json({ error: e instanceof Error ? e.message : "Invalid model." }, { status: 400 }); }
  const id = randomUUID().slice(0, 12);
  await saveShare(id, parsed.data);
  return NextResponse.json({ id });
}