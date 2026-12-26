// Fixed window request budget per client, bounded in memory
export function createLimiter({ points, windowMs, maxClients = 10_000 }) {
  const buckets = new Map()

  function makeRoom(now) {
    for (const [key, bucket] of buckets) {
      if (bucket.resetAt <= now) buckets.delete(key)
    }
    while (buckets.size >= maxClients) buckets.delete(buckets.keys().next().value)
  }

  return {
    take(key, cost) {
      const now = Date.now()
      let bucket = buckets.get(key)
      if (bucket && bucket.resetAt <= now) {
        buckets.delete(key)
        bucket = undefined
      }
      if (!bucket) {
        if (buckets.size >= maxClients) makeRoom(now)
        bucket = { used: 0, resetAt: now + windowMs }
        buckets.set(key, bucket)
      }
      const retryAfter = Math.max(1, Math.ceil((bucket.resetAt - now) / 1000))
      if (bucket.used + cost > points) return { allowed: false, retryAfter }
      bucket.used += cost
      return { allowed: true, retryAfter }
    },
    size: () => buckets.size
  }
}
