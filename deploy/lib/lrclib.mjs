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

export async function getLyrics({ track, artist, album, duration } = {}) {
  const params = new URLSearchParams({ track_name: track, artist_name: artist })
  if (album) params.set('album_name', album)
  if (duration) params.set('duration', String(duration))
  const key = `lyrics get ${params}`
  const hit = peek(key)
  if (hit !== undefined) return hit
  try {
    const data = await getJson(`${BASE}/get?${params}`)
    const found = {
      found: true,
      id: data.id ?? null,
      trackName: data.trackName ?? null,
      artistName: data.artistName ?? null,
      albumName: data.albumName ?? null,
      duration: data.duration ?? null,
      instrumental: Boolean(data.instrumental),
      plain: data.plainLyrics ?? null,
      synced: data.syncedLyrics ?? null
    }
    return keep(key, found, TTL.lyrics)
  } catch {
    const miss = { found: false, id: null, plain: null, synced: null }
    return keep(key, miss, TTL.lyricsMiss)
  }
}
