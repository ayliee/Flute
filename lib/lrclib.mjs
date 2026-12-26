// lrclib lyrics client with caching
import { getJson } from './http.mjs'
import { cached, peek, keep } from './cache.mjs'
import { TTL } from './config.mjs'

const BASE = 'https://lrclib.net/api'

export async function searchLyrics({ track, artist, album } = {}) {
  const params = new URLSearchParams()
  if (track) params.set('track_name', track)
  if (artist) params.set('artist_name', artist)
  if (album) params.set('album_name', album)
  return cached(`lyrics search ${params}`, TTL.lyricsSearch, () => getJson(`${BASE}/search?${params}`))
}

async function lookup(params, track, artist, seconds) {
  try {
    return await getJson(`${BASE}/get?${params}`)
  } catch (err) {
    if (err.status !== 404) throw err
  }
  const list = await searchLyrics({ track, artist })
  const close = list.filter(x => !seconds || Math.abs(x.duration - seconds) <= 3)
  return close.find(x => x.syncedLyrics) ?? close[0] ?? null
}

export async function getLyrics({ track, artist, album, duration } = {}) {
  const params = new URLSearchParams({ track_name: track, artist_name: artist })
  const seconds = Number(duration) >= 1 && Number(duration) <= 3600 ? Math.round(Number(duration)) : 0
  if (album) params.set('album_name', album)
  if (seconds) params.set('duration', String(seconds))
  const key = `lyrics get ${params}`
  const hit = peek(key)
  if (hit !== undefined) return hit
  // Outages and rate limits throw, so they are never stored as "no lyrics"
  const data = await lookup(params, track, artist, seconds)
  if (!data) return keep(key, { found: false, id: null, plain: null, synced: null }, TTL.lyricsMiss)
  return keep(key, {
    found: true,
    id: data.id ?? null,
    trackName: data.trackName ?? null,
    artistName: data.artistName ?? null,
    albumName: data.albumName ?? null,
    duration: data.duration ?? null,
    instrumental: Boolean(data.instrumental),
    plain: data.plainLyrics ?? null,
    synced: data.syncedLyrics ?? null
  }, TTL.lyrics)
}

// Retries only on "no match". An outage throws from getLyrics and is left to the caller
export async function findLyrics({ fallback, ...query }) {
  const first = await getLyrics(query)
  if (first.found || !fallback) return first
  const second = await getLyrics(fallback)
  return second.found ? second : first
}
