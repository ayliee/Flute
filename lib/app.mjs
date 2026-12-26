// Route table and request handling, shared by the server and the tests
import http from 'node:http'
import { URL } from 'node:url'
import {
  searchTracks, searchUsers, searchAlbums, searchPlaylists,
  resolve, artistId,
  getTrack, getTrackComments, getRelated, getStream, getWaveform,
  getArtist, getArtistTracks, getArtistTopTracks, getArtistPlaylists, getArtistLikes,
  getPlaylist, player
} from './soundcloud.mjs'
import { searchLyrics, getLyrics } from './lrclib.mjs'
import { sendJson, sendHtml, sendError, sendOptions } from './response.mjs'
import { docsPage } from './docs.mjs'
import { cacheStats } from './cache.mjs'
import { CDN, RATE, TRUST_PROXY } from './config.mjs'
import { createLimiter } from './ratelimit.mjs'
import { HttpError } from './errors.mjs'

function clampInt(value, min, max, fallback) {
  if (value === null || value === '') return fallback
  const n = Number(value)
  if (!Number.isFinite(n)) return fallback
  return Math.min(max, Math.max(min, Math.trunc(n)))
}

function required(url, name) {
  const value = url.searchParams.get(name)
  if (!value) throw new HttpError(400, `Missing ${name} parameter`)
  return value
}

function requiredId(url) {
  const id = required(url, 'id')
  if (!/^\d{1,20}$/.test(id)) throw new HttpError(400, 'id must be numeric')
  return id
}

function soundcloudUrl(value) {
  let parsed = null
  try { parsed = new URL(value) } catch {}
  if (!parsed || !['http:', 'https:'].includes(parsed.protocol) || !/(^|\.)soundcloud\.com$/.test(parsed.hostname)) {
    throw new HttpError(400, 'url must be a soundcloud.com link')
  }
  parsed.protocol = 'https:'
  return parsed.href
}

function page(url) {
  const cursor = url.searchParams.get('cursor')
  return cursor ? cursor.slice(0, 200) : clampInt(url.searchParams.get('offset'), 0, 5000, 0)
}

function artistRef(url) {
  const id = url.searchParams.get('id')
  const link = url.searchParams.get('url')
  return { id, url: link ? soundcloudUrl(link) : null }
}

function indexJson() {
  return {
    name: 'Flute',
    description: 'SoundCloud music API with live and synced lyrics',
    docs: '/docs',
    endpoints: [
      'GET /health',
      'GET /api/health',
      'GET /api/search?q=&type=tracks|users|albums|playlists&limit=&offset=',
      'GET /api/resolve?url=',
      'GET /api/track?id=',
      'GET /api/track/comments?id=&limit=&cursor=',
      'GET /api/track/related?id=&limit=',
      'GET /api/stream?id=',
      'GET /api/waveform?id=',
      'GET /api/artist?id=|url=',
      'GET /api/artist/tracks?id=|url=&limit=&cursor=',
      'GET /api/artist/top?id=|url=&limit=',
      'GET /api/artist/playlists?id=|url=&limit=&cursor=',
      'GET /api/artist/likes?id=|url=&limit=&cursor=',
      'GET /api/playlist?id=',
      'GET /api/lyrics?track=&artist=&album=&duration=',
      'GET /api/lyrics/search?track=&artist=&album=',
      'GET /api/player?url=|id='
    ]
  }
}

const SEARCH_TYPES = {
  tracks: searchTracks,
  users: searchUsers,
  albums: searchAlbums,
  playlists: searchPlaylists
}

const healthRoute = () => ({ ok: true, name: 'Flute', cache: cacheStats() })

const playerRoute = (url) => {
  if (url.searchParams.get('id')) return player({ id: requiredId(url) })
  return player({ url: soundcloudUrl(required(url, 'url')) })
}

const routes = new Map([
  ['/api', { cdn: CDN.day, handler: indexJson }],
  ['/health', { cdn: CDN.none, handler: healthRoute }],
  ['/api/health', { cdn: CDN.none, handler: healthRoute }],

  ['/api/search', { cdn: CDN.short * 2, handler: async (url) => {
    const q = required(url, 'q')
    const type = url.searchParams.get('type') || 'tracks'
    if (!Object.hasOwn(SEARCH_TYPES, type)) throw new HttpError(400, 'Unknown type, use tracks, users, albums or playlists')
    const run = SEARCH_TYPES[type]
    const limit = clampInt(url.searchParams.get('limit'), 1, 50, 20)
    const offset = clampInt(url.searchParams.get('offset'), 0, 5000, 0)
    return { query: q, type, results: await run(q, limit, offset) }
  } }],

  ['/api/resolve', { cdn: CDN.medium, handler: (url) => resolve(soundcloudUrl(required(url, 'url'))) }],

  ['/api/track', { cdn: CDN.medium, handler: async (url) => ({ track: await getTrack(requiredId(url)) }) }],

  ['/api/track/comments', { cdn: CDN.short, handler: (url) =>
    getTrackComments(requiredId(url), clampInt(url.searchParams.get('limit'), 1, 50, 20), page(url)) }],

  ['/api/track/related', { cdn: CDN.short * 3, handler: async (url) =>
    ({ tracks: await getRelated(requiredId(url), clampInt(url.searchParams.get('limit'), 1, 50, 10)) }) }],

  ['/api/stream', { cdn: CDN.short, handler: async (url) => ({ stream: await getStream(requiredId(url)) }) }],

  ['/api/waveform', { cdn: CDN.day, handler: (url) => getWaveform(requiredId(url)) }],

  ['/api/artist', { cdn: CDN.long, handler: async (url) =>
    ({ artist: await getArtist(await artistId(artistRef(url))) }) }],

  ['/api/artist/tracks', { cdn: CDN.medium, handler: async (url) =>
    getArtistTracks(await artistId(artistRef(url)),
      clampInt(url.searchParams.get('limit'), 1, 50, 20),
      page(url)) }],

  ['/api/artist/top', { cdn: CDN.medium, handler: async (url) =>
    ({ tracks: await getArtistTopTracks(await artistId(artistRef(url)),
      clampInt(url.searchParams.get('limit'), 1, 50, 10)) }) }],

  ['/api/artist/playlists', { cdn: CDN.medium, handler: async (url) =>
    getArtistPlaylists(await artistId(artistRef(url)),
      clampInt(url.searchParams.get('limit'), 1, 50, 20),
      page(url)) }],

  ['/api/artist/likes', { cdn: CDN.short * 3, handler: async (url) =>
    getArtistLikes(await artistId(artistRef(url)), clampInt(url.searchParams.get('limit'), 1, 50, 20), page(url)) }],

  ['/api/playlist', { cdn: CDN.medium, handler: async (url) => ({ playlist: await getPlaylist(requiredId(url)) }) }],

  ['/api/lyrics', { cdn: CDN.day, handler: (url) => getLyrics({
    track: required(url, 'track'),
    artist: required(url, 'artist'),
    album: url.searchParams.get('album'),
    duration: url.searchParams.get('duration')
  }) }],

  ['/api/lyrics/search', { cdn: CDN.long, handler: async (url) => ({
    lyrics: await searchLyrics({
      track: required(url, 'track'),
      artist: url.searchParams.get('artist'),
      album: url.searchParams.get('album')
    })
  }) }],

  ['/api/player', { cdn: CDN.short, handler: playerRoute }],
  ['/api/enrich', { cdn: CDN.short, handler: playerRoute }]
])

function baseUrl(req) {
  if (process.env.PUBLIC_URL) return process.env.PUBLIC_URL.replace(/\/+$/, '')
  const forwarded = String(req.headers['x-forwarded-proto'] || '').split(',')[0].trim()
  const proto = forwarded === 'https' ? 'https' : 'http'
  const host = String(req.headers.host || '')
  return `${proto}://${/^[a-z0-9.-]+(:\d+)?$/i.test(host) ? host : 'localhost'}`
}

function describe(err) {
  if (err.expose) return [err.status, err.message]
  if (err.status === 404) return [404, 'Not found']
  if (err.status === 429) return [429, 'Upstream rate limit, try again shortly']
  if (err.name === 'TimeoutError') return [504, 'Upstream timed out']
  if (err.status || err.name === 'SyntaxError' || err.message === 'fetch failed') return [502, 'Upstream request failed']
  return [500, 'Internal error']
}

function cdnFor(data, fallback) {
  if (data?.partial) return 60
  if (data?.found === false) return CDN.short
  return fallback
}

const EXEMPT = new Set(['/', '/docs', '/api', '/health', '/api/health'])
const HEAVY = new Set(['/api/player', '/api/enrich'])

// Only the address added by the proxy itself can be trusted, a client can send the rest
function clientKey(req, trustProxy) {
  let forwarded = ''
  if (process.env.VERCEL) forwarded = String(req.headers['x-real-ip'] ?? '')
  else if (trustProxy) forwarded = String(req.headers['x-forwarded-for'] ?? '').split(',').pop()
  return forwarded.trim().slice(0, 64) || (req.socket.remoteAddress ?? 'unknown')
}

export function createHandler({ rate = RATE, trustProxy = TRUST_PROXY } = {}) {
  const limiter = rate.points > 0 ? createLimiter(rate) : null

  return async function handler(req, res) {
    try {
      if (req.method === 'OPTIONS') return sendOptions(res)
      if (req.method !== 'GET' && req.method !== 'HEAD') return sendError(res, 'Method not allowed', 405)
      // Prefixing the origin keeps paths like // from being read as a hostname
      const url = new URL(`http://localhost${req.url.startsWith('/') ? req.url : '/'}`)
      if (limiter && !EXEMPT.has(url.pathname)) {
        const verdict = limiter.take(clientKey(req, trustProxy), HEAVY.has(url.pathname) ? 5 : 1)
        if (!verdict.allowed) {
          return sendError(res, 'Rate limit exceeded, try again later', 429, {
            'retry-after': String(verdict.retryAfter),
            'access-control-expose-headers': 'Retry-After'
          })
        }
      }
      if (url.pathname === '/' || url.pathname === '/docs') {
        return sendHtml(res, docsPage(baseUrl(req)), 200, CDN.medium)
      }
      const entry = routes.get(url.pathname)
      if (!entry) return sendError(res, 'Route not found', 404)
      const data = await entry.handler(url)
      sendJson(res, data, 200, cdnFor(data, entry.cdn))
    } catch (err) {
      const [status, message] = describe(err)
      if (status >= 500) console.error(req.method, req.url, err)
      sendError(res, message, status)
    }
  }
}

export const handler = createHandler()

export function createServer(options) {
  return http.createServer(createHandler(options))
}
