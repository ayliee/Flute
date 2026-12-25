// API server and route table
import http from 'node:http'
import { URL, fileURLToPath } from 'node:url'
import {
  searchTracks, searchUsers, searchAlbums, searchPlaylists,
  resolve, artistId,
  getTrack, getTrackComments, getRelated, getStream, getWaveform,
  getArtist, getArtistTracks, getArtistTopTracks, getArtistPlaylists, getArtistLikes,
  getPlaylist, player
} from './lib/soundcloud.js'
import { searchLyrics, getLyrics } from './lib/lrclib.js'
import { getCreator, CREATOR_ID } from './lib/lanyard.js'
import { sendJson, sendHtml, sendError, sendOptions } from './lib/response.js'
import { docsPage } from './lib/docs.js'
import { cacheStats } from './lib/cache.js'
import { CDN } from './lib/config.js'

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

function artistRef(url) {
  return { id: url.searchParams.get('id'), url: url.searchParams.get('url') }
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
      'GET /api/player?url=|id=',
      'GET /api/credits'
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

const playerRoute = (url) => player(artistRef(url))

const routes = new Map([
  ['/api', { cdn: CDN.day, handler: indexJson }],
  ['/health', { cdn: CDN.none, handler: healthRoute }],
  ['/api/health', { cdn: CDN.none, handler: healthRoute }],

  ['/api/search', { cdn: CDN.short * 2, handler: async (url) => {
    const q = required(url, 'q')
    const type = url.searchParams.get('type') || 'tracks'
    const run = SEARCH_TYPES[type]
    if (!run) throw new Error('Unknown type, use tracks, users, albums or playlists')
    const limit = clampInt(url.searchParams.get('limit'), 1, 50, 20)
    const offset = clampInt(url.searchParams.get('offset'), 0, 5000, 0)
    return { query: q, type, results: await run(q, limit, offset) }
  } }],

  ['/api/resolve', { cdn: CDN.medium, handler: (url) => resolve(required(url, 'url')) }],

  ['/api/track', { cdn: CDN.medium, handler: async (url) => ({ track: await getTrack(required(url, 'id')) }) }],

  ['/api/track/comments', { cdn: CDN.short, handler: (url) =>
    getTrackComments(required(url, 'id'), clampInt(url.searchParams.get('limit'), 1, 50, 20)) }],

  ['/api/track/related', { cdn: CDN.short * 3, handler: async (url) =>
    ({ tracks: await getRelated(required(url, 'id'), clampInt(url.searchParams.get('limit'), 1, 50, 10)) }) }],

  ['/api/stream', { cdn: CDN.short, handler: async (url) => ({ stream: await getStream(required(url, 'id')) }) }],

  ['/api/waveform', { cdn: CDN.day, handler: (url) => getWaveform(required(url, 'id')) }],

  ['/api/artist', { cdn: CDN.long, handler: async (url) =>
    ({ artist: await getArtist(await artistId(artistRef(url))) }) }],

  ['/api/artist/tracks', { cdn: CDN.medium, handler: async (url) =>
    getArtistTracks(await artistId(artistRef(url)),
      clampInt(url.searchParams.get('limit'), 1, 50, 20),
      clampInt(url.searchParams.get('offset'), 0, 5000, 0)) }],

  ['/api/artist/top', { cdn: CDN.medium, handler: async (url) =>
    ({ tracks: await getArtistTopTracks(await artistId(artistRef(url)),
      clampInt(url.searchParams.get('limit'), 1, 50, 10)) }) }],

  ['/api/artist/playlists', { cdn: CDN.medium, handler: async (url) =>
    getArtistPlaylists(await artistId(artistRef(url)),
      clampInt(url.searchParams.get('limit'), 1, 50, 20),
      clampInt(url.searchParams.get('offset'), 0, 5000, 0)) }],

  ['/api/artist/likes', { cdn: CDN.short * 3, handler: async (url) =>
    getArtistLikes(await artistId(artistRef(url)), clampInt(url.searchParams.get('limit'), 1, 50, 20)) }],

  ['/api/playlist', { cdn: CDN.medium, handler: async (url) => ({ playlist: await getPlaylist(required(url, 'id')) }) }],

  ['/api/lyrics', { cdn: CDN.day, handler: (url) => getLyrics({
    track: required(url, 'track'),
    artist: required(url, 'artist'),
    album: url.searchParams.get('album'),
    duration: url.searchParams.get('duration')
  }) }],

  ['/api/lyrics/search', { cdn: CDN.long, handler: async (url) => ({
    lyrics: await searchLyrics({
      track: url.searchParams.get('track'),
      artist: url.searchParams.get('artist'),
      album: url.searchParams.get('album')
    })
  }) }],

  ['/api/player', { cdn: CDN.short, handler: playerRoute }],
  ['/api/enrich', { cdn: CDN.short, handler: playerRoute }],

  ['/api/credits', { cdn: CDN.short, handler: async () => ({
    creator: await getCreator(),
    profile: `https://discord.com/users/${CREATOR_ID}`,
    sources: { music: 'SoundCloud', lyrics: 'lrclib', presence: 'Lanyard' }
  }) }]
])

function baseUrl(req) {
  const proto = req.headers['x-forwarded-proto'] || 'http'
  return `${proto}://${req.headers.host || 'localhost'}`
}

export async function handler(req, res) {
  const url = new URL(req.url, 'http://localhost')
  try {
    if (req.method === 'OPTIONS') return sendOptions(res)
    if (req.method === 'GET' && (url.pathname === '/' || url.pathname === '/docs')) {
      return sendHtml(res, docsPage(baseUrl(req)), 200, CDN.medium)
    }
    const entry = req.method === 'GET' ? routes.get(url.pathname) : null
    if (!entry) return sendError(res, 'Route not found', 404)
    sendJson(res, await entry.handler(url), 200, entry.cdn)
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
  createServer().listen(PORT, '0.0.0.0', () => console.log(`Flute API listening on port ${PORT}`))
}
