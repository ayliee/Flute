import { test, mock, afterEach } from 'node:test'
import assert from 'node:assert/strict'
import { createLimiter } from '../lib/ratelimit.mjs'

afterEach(() => mock.timers.reset())

test('a client is refused after its points run out and gets them back after the window', () => {
  mock.timers.enable({ apis: ['Date'], now: 1_800_000_000_000 })
  const limiter = createLimiter({ points: 3, windowMs: 60_000 })
  assert.equal(limiter.take('a', 1).allowed, true)
  assert.equal(limiter.take('a', 1).allowed, true)
  assert.equal(limiter.take('a', 1).allowed, true)
  const refused = limiter.take('a', 1)
  assert.equal(refused.allowed, false)
  assert.equal(refused.retryAfter, 60)
  assert.equal(limiter.take('b', 1).allowed, true)
  mock.timers.tick(60_000)
  assert.equal(limiter.take('a', 1).allowed, true)
})

test('a refused request does not spend points', () => {
  mock.timers.enable({ apis: ['Date'], now: 1_800_000_000_000 })
  const limiter = createLimiter({ points: 5, windowMs: 60_000 })
  assert.equal(limiter.take('a', 4).allowed, true)
  assert.equal(limiter.take('a', 5).allowed, false)
  assert.equal(limiter.take('a', 1).allowed, true)
})

test('memory stays bounded: expired entries go first, then the oldest', () => {
  mock.timers.enable({ apis: ['Date'], now: 1_800_000_000_000 })
  const limiter = createLimiter({ points: 1, windowMs: 1_000, maxClients: 2 })
  limiter.take('a', 1)
  limiter.take('b', 1)
  assert.equal(limiter.size(), 2)
  mock.timers.tick(2_000)
  limiter.take('c', 1)
  assert.equal(limiter.size(), 1)
  limiter.take('d', 1)
  limiter.take('e', 1)
  assert.equal(limiter.size(), 2)
  assert.equal(limiter.take('c', 1).allowed, true, 'the oldest live entry was evicted')
})
