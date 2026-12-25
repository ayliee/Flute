// Outbound HTTP client with retries and backoff
import { browserHeaders, paced } from './stealth.mjs'

const TIMEOUT = 15000
const TRIES = 3

function sleep(ms) {
  return new Promise(resolve => setTimeout(resolve, ms))
}

async function attempt(target, headers) {
  const res = await fetch(target, {
    headers: browserHeaders(headers),
    redirect: 'follow',
    signal: AbortSignal.timeout(TIMEOUT)
  })
  if (!res.ok) {
    const err = new Error(`Request failed with status ${res.status}`)
    err.status = res.status
    err.retryable = res.status === 429 || res.status >= 500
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
      return await paced(() => attempt(target, headers))
    } catch (err) {
      lastError = err
      const worthRetrying = err.retryable || isNetworkError(err)
      if (!worthRetrying || i === TRIES - 1) break
      await sleep(350 * 2 ** i + Math.floor(Math.random() * 250))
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
