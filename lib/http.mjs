// Outbound HTTP client with retries and backoff
import { browserHeaders, queued } from './stealth.mjs'

const TIMEOUT = 15000
const TRIES = 3
const APP_AGENT = 'Flute/1.0 (https://github.com/ayliee/Flute)'
const SOUNDCLOUD = /(^|\.)(soundcloud\.com|sndcdn\.com)$/

function sleep(ms) {
  return new Promise(resolve => setTimeout(resolve, ms))
}

async function attempt(target, headers) {
  const res = await fetch(target, {
    headers: SOUNDCLOUD.test(new URL(target).hostname)
      ? browserHeaders(headers)
      : { 'user-agent': APP_AGENT, ...headers },
    redirect: 'follow',
    signal: AbortSignal.timeout(TIMEOUT)
  })
  if (!res.ok) {
    const err = new Error(`Request failed with status ${res.status}`)
    err.status = res.status
    err.retryable = res.status === 429 || res.status >= 500
    err.retryAfter = Number(res.headers.get('retry-after')) || 0
    await res.body?.cancel()
    throw err
  }
  return res.text()
}

function isNetworkError(err) {
  return err.name === 'TimeoutError' || err.name === 'AbortError' || err.name === 'TypeError'
}

async function request(target, headers = {}) {
  let lastError = null
  for (let i = 0; i < TRIES; i++) {
    try {
      return await queued(new URL(target).hostname, () => attempt(target, headers))
    } catch (err) {
      lastError = err
      const worthRetrying = err.retryable || isNetworkError(err)
      if (!worthRetrying || i === TRIES - 1) break
      const backoff = 350 * 2 ** i + Math.floor(Math.random() * 250)
      await sleep(Math.min(5000, Math.max(backoff, (err.retryAfter || 0) * 1000)))
    }
  }
  throw lastError
}

export async function getText(target, headers) {
  return request(target, headers)
}

export async function getJson(target, headers) {
  return JSON.parse(await request(target, headers))
}
