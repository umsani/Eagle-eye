// Simple in-memory limiter (per key). It lives in server memory, so on serverless hosting it only slows
// bursts on one instance. Use a shared store (for example Upstash Redis) for strict limits.
const hits = new Map<string, number[]>();
export function rateLimited(key: string, limit: number, windowMs: number) {
  const now = Date.now();
  const recent = (hits.get(key) ?? []).filter(t => now - t < windowMs);
  recent.push(now);
  hits.set(key, recent);
  return recent.length > limit;
}
