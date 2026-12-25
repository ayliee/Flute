// API server and route table
import http from 'node:http'
import { URL, fileURLToPath } from 'node:url'
import {
  searchTracks, searchUsers, searchAlbums, searchPlaylists,
  resolve, artistId,
  getTrack, getTrackComments, getRelated, getStream, getWaveform,
  getArtist, getArtistTracks, getArtistTopTracks, getArtistPlaylists, getArtistLikes,
  getPlaylist, player
} from './lib/soundcloud.mjs'
import { searchLyrics, getLyrics } from './lib/lrclib.mjs'
import { sendJson, sendHtml, sendError, sendOptions } from './lib/response.mjs'
import { docsPage } from './lib/docs.mjs'
import { cacheStats } from './lib/cache.mjs'
import { CDN } from './lib/config.mjs'

function clampInt(value, min, max, fallback) {
  const n = Number(value)
  if (!Number.isFinite(n)) return fallback
  return Math.min(max, Math.max(min, Math.trunc(n)))
}

function required(url, name) {
  const value = url.searchParams.get(name)
  if (!value) throw new Error(`Missing ${name} parameter`)
  return value
}

const routes = new Map()

function route(path, cdn, handler) {
  routes.set(path, { cdn, handler })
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
      'GET /api/track/comments?id=&limit=',
      'GET /api/track/related?id=&limit=',
      'GET /api/stream?id=',
      'GET /api/waveform?id=',
      'GET /api/artist?id=|url=',
      'GET /api/artist/tracks?id=|url=&limit=&offset=',
      'GET /api/artist/top?id=|url=&limit=',
      'GET /api/artist/playlists?id=|url=&limit=&offset=',
      'GET /api/artist/likes?id=|url=&limit=',
      'GET /api/playlist?id=',
      'GET /api/lyrics?track=&artist=&album=&duration=',
      'GET /api/lyrics/search?track=&artist=&album=',
      'GET /api/player?url=|id='
    ]
  }
}

route('/', CDN.day, indexJson)
route('/api', CDN.day, indexJson)

const healthRoute = () => ({ ok: true, name: 'Flute', cache: cacheStats() })

route('/health', CDN.none, healthRoute)
route('/api/health', CDN.none, healthRoute)

const SEARCH_TYPES = {
  tracks: searchTracks,
  users: searchUsers,
  albums: searchAlbums,
  playlists: searchPlaylists
}

route('/api/search', CDN.short * 2, async (url) => {
  const q = required(url, 'q')
  const type = url.searchParams.get('type') || 'tracks'
  const run = SEARCH_TYPES[type]
  if (!run) throw new Error('Unknown type, use tracks, users, albums or playlists')
  const limit = clampInt(url.searchParams.get('limit'), 1, 50, 20)
  const offset = clampInt(url.searchParams.get('offset'), 0, 5000, 0)
  return { query: q, type, results: await run(q, limit, offset) }
})

route('/api/resolve', CDN.medium, async (url) => {
  return resolve(required(url, 'url'))
})

route('/api/track', CDN.medium, async (url) => {
  return { track: await getTrack(required(url, 'id')) }
})

route('/api/track/comments', CDN.short, async (url) => {
  const limit = clampInt(url.searchParams.get('limit'), 1, 50, 20)
  return getTrackComments(required(url, 'id'), limit)
})

route('/api/track/related', CDN.short * 3, async (url) => {
  const limit = clampInt(url.searchParams.get('limit'), 1, 50, 10)
  return { tracks: await getRelated(required(url, 'id'), limit) }
})

route('/api/stream', CDN.short, async (url) => {
  return { stream: await getStream(required(url, 'id')) }
})

route('/api/waveform', CDN.day, async (url) => {
  return getWaveform(required(url, 'id'))
})

route('/api/artist', CDN.long, async (url) => {
  const id = await artistId({ id: url.searchParams.get('id'), url: url.searchParams.get('url') })
  return { artist: await getArtist(id) }
})

route('/api/artist/tracks', CDN.medium, async (url) => {
  const id = await artistId({ id: url.searchParams.get('id'), url: url.searchParams.get('url') })
  const limit = clampInt(url.searchParams.get('limit'), 1, 50, 20)
  const offset = clampInt(url.searchParams.get('offset'), 0, 5000, 0)
  return getArtistTracks(id, limit, offset)
})

route('/api/artist/top', CDN.medium, async (url) => {
  const id = await artistId({ id: url.searchParams.get('id'), url: url.searchParams.get('url') })
  const limit = clampInt(url.searchParams.get('limit'), 1, 50, 10)
  return { tracks: await getArtistTopTracks(id, limit) }
})

route('/api/artist/playlists', CDN.medium, async (url) => {
  const id = await artistId({ id: url.searchParams.get('id'), url: url.searchParams.get('url') })
  const limit = clampInt(url.searchParams.get('limit'), 1, 50, 20)
  const offset = clampInt(url.searchParams.get('offset'), 0, 5000, 0)
  return getArtistPlaylists(id, limit, offset)
})

route('/api/artist/likes', CDN.short * 3, async (url) => {
  const id = await artistId({ id: url.searchParams.get('id'), url: url.searchParams.get('url') })
  const limit = clampInt(url.searchParams.get('limit'), 1, 50, 20)
  return getArtistLikes(id, limit)
})

route('/api/playlist', CDN.medium, async (url) => {
  return { playlist: await getPlaylist(required(url, 'id')) }
})

route('/api/lyrics', CDN.day, async (url) => {
  return getLyrics({
    track: required(url, 'track'),
    artist: required(url, 'artist'),
    album: url.searchParams.get('album'),
    duration: url.searchParams.get('duration')
  })
})

route('/api/lyrics/search', CDN.long, async (url) => {
  return {
    lyrics: await searchLyrics({
      track: url.searchParams.get('track'),
      artist: url.searchParams.get('artist'),
      album: url.searchParams.get('album')
    })
  }
})

async function playerRoute(url) {
  return player({ url: url.searchParams.get('url'), id: url.searchParams.get('id') })
}

route('/api/player', CDN.short, playerRoute)
route('/api/enrich', CDN.short, playerRoute)

function baseUrl(req) {
  const proto = req.headers['x-forwarded-proto'] || 'http'
  return `${proto}://${req.headers.host || 'localhost'}`
}

export async function handler(req, res) {
  const url = new URL(req.url, 'http://localhost')
  try {
    if (req.method === 'OPTIONS') return sendOptions(res)
    const wantsHtml = /text\/html/.test(req.headers.accept ?? '')
    const isDocs = url.pathname === '/' || url.pathname === '/docs'
    if (req.method === 'GET' && isDocs && wantsHtml) {
      return sendHtml(res, docsPage(baseUrl(req)), 200, CDN.medium)
    }
    if (req.method === 'GET' && url.pathname === '/docs') {
      return sendJson(res, indexJson(), 200, CDN.day)
    }
    const entry = req.method === 'GET' ? routes.get(url.pathname) : null
    if (!entry) return sendError(res, 'Route not found', 404)
    const result = await entry.handler(url)
    sendJson(res, result, 200, entry.cdn)
  } catch (err) {
    sendError(res, err.message || 'Unexpected error', err.status === 404 ? 404 : 500)
  }
}

export function createServer() {
  return http.createServer(handler)
}

function isMainModule() {
  if (!process.argv[1]) return false
  return fileURLToPath(import.meta.url) === process.argv[1]
}

const PORT = Number(process.env.PORT) || 3000
if (isMainModule()) {
  createServer().listen(PORT, '0.0.0.0', () => console.log(`API listening on http://localhost:${PORT}`))
}
