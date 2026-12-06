interface BucketState {
  count: number;
  resetAt: number;
}

const globalForRateLimit = globalThis as typeof globalThis & {
  __scamShieldRateLimit?: Map<string, BucketState>;
};

function getBuckets(): Map<string, BucketState> {
  if (!globalForRateLimit.__scamShieldRateLimit) {
    globalForRateLimit.__scamShieldRateLimit = new Map<string, BucketState>();
  }
  return globalForRateLimit.__scamShieldRateLimit;
}

export function getClientIp(request: Request): string {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) {
    const first = forwarded.split(",")[0]?.trim();
    if (first) return first;
  }
  const realIp = request.headers.get("x-real-ip")?.trim();
  if (realIp) return realIp;
  return "127.0.0.1";
}

export interface RateLimitResult {
  allowed: boolean;
  remaining: number;
  retryAfterSec: number;
}

/**
 * Simple in-memory fixed-window IP rate limiter.
 */
export function checkRateLimit(
  bucketName: string,
  ip: string,
  maxRequests: number,
  windowMs = 60_000
): RateLimitResult {
  const buckets = getBuckets();
  const key = `${bucketName}:${ip}`;
  const now = Date.now();
  const existing = buckets.get(key);

  if (!existing || now >= existing.resetAt) {
    buckets.set(key, { count: 1, resetAt: now + windowMs });
    return {
      allowed: true,
      remaining: Math.max(0, maxRequests - 1),
      retryAfterSec: Math.ceil(windowMs / 1000),
    };
  }

  if (existing.count >= maxRequests) {
    return {
      allowed: false,
      remaining: 0,
      retryAfterSec: Math.max(1, Math.ceil((existing.resetAt - now) / 1000)),
    };
  }

  existing.count += 1;
  return {
    allowed: true,
    remaining: Math.max(0, maxRequests - existing.count),
    retryAfterSec: Math.max(1, Math.ceil((existing.resetAt - now) / 1000)),
  };
}
