// In memory cache with TTL, size cap and request coalescing
const store = new Map()
const pending = new Map()
const MAX_ENTRIES = 500

export function peek(key) {
  const hit = store.get(key)
  if (!hit) return undefined
  if (hit.expires <= Date.now()) {
    store.delete(key)
    return undefined
  }
  store.delete(key)
  store.set(key, hit)
  return hit.value
}

export function keep(key, value, ttl) {
  store.delete(key)
  store.set(key, { value, expires: Date.now() + ttl })
  prune()
  return value
}

export function drop(key) {
  store.delete(key)
}

export async function cached(key, ttl, fetcher) {
  const hit = peek(key)
  if (hit !== undefined) return hit
  if (pending.has(key)) return pending.get(key)
  const run = Promise.resolve()
    .then(fetcher)
    .then(value => {
      pending.delete(key)
      return keep(key, value, ttl)
    })
    .catch(err => {
      pending.delete(key)
      throw err
    })
  pending.set(key, run)
  return run
}

export function cacheStats() {
  return { entries: store.size, pending: pending.size }
}

function prune() {
  if (store.size <= MAX_ENTRIES) return
  const target = Math.floor(MAX_ENTRIES * 0.9)
  for (const key of store.keys()) {
    if (store.size <= target) break
    store.delete(key)
  }
}
