const buckets = new Map<string, { count: number; resetAt: number }>();
export async function rateLimit(key: string, limit = 12, windowMs = 60_000) {
  // Optional Upstash REST backend for multi-instance deployments.
  const url = process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.UPSTASH_REDIS_REST_TOKEN;
  if (url && token) {
    const redisKey = `meterline:rl:${key}`;
    const result = await fetch(`${url}/pipeline`, {
      method: "POST", headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
      body: JSON.stringify([["INCR", redisKey], ["EXPIRE", redisKey, Math.ceil(windowMs / 1000)]])
    });
    if (!result.ok) return false;
    const data = await result.json();
    return Number(data?.[0]?.result ?? 0) <= limit;
  }
  const now = Date.now();
  const current = buckets.get(key);
  if (!current || current.resetAt <= now) {
    buckets.set(key, { count: 1, resetAt: now + windowMs }); return true;
  }
  current.count += 1;
  return current.count <= limit;
}
export function getClientKey(request: Request) {
  return request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
}