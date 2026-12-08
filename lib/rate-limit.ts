import { ApiError } from "@/lib/api-error";
import { prisma } from "@/lib/prisma";

type Bucket = { timestamps: number[] };

const memoryBuckets = new Map<string, Bucket>();

const useDatabase =
  process.env.RATE_LIMIT_STORE !== "memory" && Boolean(process.env.DATABASE_URL);

function rateLimitMemory(key: string, limit: number, windowMs: number) {
  const now = Date.now();
  const bucket = memoryBuckets.get(key) ?? { timestamps: [] };
  bucket.timestamps = bucket.timestamps.filter((stamp) => now - stamp < windowMs);
  if (bucket.timestamps.length >= limit) {
    throw new ApiError(429, "RATE_LIMITED", "Too many requests. Please wait and try again.");
  }
  bucket.timestamps.push(now);
  memoryBuckets.set(key, bucket);
}

export async function rateLimit(key: string, limit: number, windowMs: number) {
  if (!useDatabase) {
    rateLimitMemory(key, limit, windowMs);
    return;
  }

  const since = new Date(Date.now() - windowMs);
  const count = await prisma.rateLimitHit.count({
    where: { key, createdAt: { gte: since } },
  });
  if (count >= limit) {
    throw new ApiError(429, "RATE_LIMITED", "Too many requests. Please wait and try again.");
  }

  await prisma.rateLimitHit.create({ data: { key } });

  if (Math.random() < 0.02) {
    void prisma.rateLimitHit
      .deleteMany({ where: { createdAt: { lt: new Date(Date.now() - 24 * 60 * 60 * 1000) } } })
      .catch(() => undefined);
  }
}

/** Sync helper for unit tests that pin RATE_LIMIT_STORE=memory. */
export function rateLimitSync(key: string, limit: number, windowMs: number) {
  rateLimitMemory(key, limit, windowMs);
}

export function resetRateLimits() {
  memoryBuckets.clear();
}
