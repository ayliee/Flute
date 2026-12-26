import { test } from 'node:test'
import assert from 'node:assert/strict'
import { createServer } from '../lib/app.mjs'

// These cases choose the platform themselves, even when the suite runs on Vercel
delete process.env.VERCEL

const wait = (ms) => new Promise(resolve => setTimeout(resolve, ms))

async function start(options) {
  const server = createServer(options)
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve))
  return {
    base: `http://127.0.0.1:${server.address().port}`,
    close: () => new Promise(resolve => server.close(resolve))
  }
}

const bad = (base, headers = {}) => fetch(`${base}/api/track?id=x`, { headers })

test('over the limit gets a 429 with Retry-After, the window resets, and exempt routes stay open', async () => {
  const { base, close } = await start({ rate: { points: 3, windowMs: 400 }, trustProxy: false })
  try {
    for (let i = 0; i < 3; i++) assert.equal((await bad(base)).status, 400)

    const refused = await bad(base)
    assert.equal(refused.status, 429)
    assert.match(refused.headers.get('retry-after'), /^\d+$/)
    assert.equal(refused.headers.get('cache-control'), 'no-store')
    assert.equal(refused.headers.get('access-control-expose-headers'), 'Retry-After')
    assert.equal(refused.headers.get('access-control-allow-origin'), '*')
    assert.equal(typeof (await refused.json()).error, 'string')

    for (const path of ['/', '/docs', '/api', '/health', '/api/health']) {
      assert.equal((await fetch(base + path)).status, 200, path)
    }

    await wait(450)
    assert.equal((await bad(base)).status, 400, 'a fresh window allows requests again')
  } finally {
    await close()
  }
})

test('player and enrich cost five points each', async () => {
  const { base, close } = await start({ rate: { points: 5, windowMs: 60_000 }, trustProxy: false })
  try {
    assert.equal((await fetch(`${base}/api/player?id=x`)).status, 400)
    assert.equal((await bad(base)).status, 429)
  } finally {
    await close()
  }
})

test('TRUST_PROXY keys each client by the last forwarded address, so a faked first one changes nothing', async () => {
  const { base, close } = await start({ rate: { points: 1, windowMs: 60_000 }, trustProxy: true })
  try {
    assert.equal((await bad(base, { 'x-forwarded-for': '1.1.1.1, 9.9.9.9' })).status, 400)
    assert.equal((await bad(base, { 'x-forwarded-for': '2.2.2.2, 9.9.9.9' })).status, 429)
    assert.equal((await bad(base, { 'x-forwarded-for': '1.1.1.1, 8.8.8.8' })).status, 400)
  } finally {
    await close()
  }
})

test('on Vercel each client is keyed by x-real-ip, with or without TRUST_PROXY', async () => {
  process.env.VERCEL = '1'
  try {
    for (const trustProxy of [false, true]) {
      const { base, close } = await start({ rate: { points: 1, windowMs: 60_000 }, trustProxy })
      try {
        assert.equal((await bad(base, { 'x-real-ip': '1.1.1.1', 'x-forwarded-for': '5.5.5.5' })).status, 400)
        assert.equal((await bad(base, { 'x-real-ip': '1.1.1.1', 'x-forwarded-for': '6.6.6.6' })).status, 429)
        assert.equal((await bad(base, { 'x-real-ip': '2.2.2.2' })).status, 400)
      } finally {
        await close()
      }
    }
  } finally {
    delete process.env.VERCEL
  }
})

test('a missing proxy header falls back to the socket address', async () => {
  const { base, close } = await start({ rate: { points: 1, windowMs: 60_000 }, trustProxy: true })
  try {
    assert.equal((await bad(base)).status, 400)
    assert.equal((await bad(base)).status, 429)
  } finally {
    await close()
  }
})

test('without TRUST_PROXY the forwarded header is ignored', async () => {
  const { base, close } = await start({ rate: { points: 1, windowMs: 60_000 }, trustProxy: false })
  try {
    assert.equal((await bad(base, { 'x-forwarded-for': '1.1.1.1' })).status, 400)
    assert.equal((await bad(base, { 'x-forwarded-for': '2.2.2.2' })).status, 429)
  } finally {
    await close()
  }
})

test('zero points turns the limit off', async () => {
  const { base, close } = await start({ rate: { points: 0, windowMs: 60_000 }, trustProxy: false })
  try {
    for (let i = 0; i < 10; i++) assert.equal((await bad(base)).status, 400)
  } finally {
    await close()
  }
})
