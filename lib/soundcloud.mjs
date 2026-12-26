// SoundCloud data client with caching and full object shaping
import { getJson, getText } from './http.mjs'
import { cached, peek, drop } from './cache.mjs'
import { HttpError } from './errors.mjs'
import { TTL } from './config.mjs'
import { findLyrics } from './lrclib.mjs'

const HOME = 'https://soundcloud.com'
const API = 'https://api-v2.soundcloud.com'

function readClientId(code) {
  const match = code.match(/client_id["']?\s*[:=]\s*["']([a-zA-Z0-9]{8,})["']/)
  return match ? match[1] : null
}

async function scrapeClientId() {
  const page = await getText(HOME, { accept: 'text/html,application/xhtml+xml' })
  const scripts = [...page.matchAll(/<script[^>]+src="([^"]+\.js)"/g)].map(m => m[1])
  // The id usually sits in one of the last bundles
  for (const part of scripts.reverse()) {
    const src = part.startsWith('http') ? part : HOME + part
    const code = await getText(src, { accept: '*/*' }).catch(() => '')
    const id = readClientId(code)
    if (id) return id
  }
  throw new HttpError(502, 'Unable to resolve SoundCloud client id')
}

const CLIENT_KEY = 'soundcloud client id'
let refreshedAt = 0
let lastGoodId = null

async function fetchClientId() {
  try {
    lastGoodId = await scrapeClientId()
    return lastGoodId
  } catch (err) {
    if (!lastGoodId) throw err
    console.error('SoundCloud client id refresh failed, keeping the last good one:', err.message)
    return lastGoodId
  }
}

function getClientId() {
  return cached(CLIENT_KEY, TTL.clientId, fetchClientId)
}

async function withClientId(call) {
  const used = await getClientId()
  try {
    return await call(used)
  } catch (err) {
    if (err.status !== 401 && err.status !== 403) throw err
    // At most one rescrape a minute, so a private track cannot force a loop
    if (peek(CLIENT_KEY) === used && Date.now() - refreshedAt > 60_000) {
      refreshedAt = Date.now()
      drop(CLIENT_KEY)
    }
    return call(await getClientId())
  }
}

async function api(path, params = {}, ttl) {
  const key = `${path} ${JSON.stringify(params)}`
  const run = () => withClientId(id => {
    const query = new URLSearchParams({ ...params, client_id: id, app_locale: 'en' })
    return getJson(`${API}${path}?${query}`)
  })
  return ttl ? cached(key, ttl, run) : run()
}

function cursorOf(next) {
  try {
    return new URL(next).searchParams.get('offset')
  } catch {
    return null
  }
}

// SoundCloud sends only ids for most playlist entries, so fetch the rest
async function hydrate(playlist) {
  const tracks = playlist.tracks ?? []
  const ids = tracks.filter(t => t && !t.title).map(t => t.id)
  const found = new Map()
  for (let i = 0; i < ids.length; i += 50) {
    const list = await api('/tracks', { ids: ids.slice(i, i + 50).join(',') }, TTL.track).catch(() => [])
    if (Array.isArray(list)) for (const t of list) found.set(t.id, t)
  }
  return { ...playlist, tracks: tracks.map(t => found.get(t?.id) ?? t) }
}

function hd(url) {
  return url ? url.replace('large', 't500x500') : null
}

function cover(url, size) {
  return url ? url.replace(/-large(?=\.)/, `-${size}`) : null
}

function cleanTitle(title) {
  const cleaned = String(title)
    .replace(/\([^)]*\)|\[[^\]]*\]/g, ' ')
    .split('|')[0]
    .replace(/\s{2,}/g, ' ')
    .trim()
  return cleaned || String(title)
}

function miniUser(u) {
  if (!u) return null
  return {
    id: u.id,
    username: u.username ?? null,
    name: u.full_name || u.username || null,
    permalink: u.permalink_url ?? null,
    avatar: u.avatar_url ?? null,
    avatarHd: hd(u.avatar_url)
  }
}

function simpleTrack(t) {
  return {
    id: t.id,
    title: t.title ?? null,
    artist: miniUser(t.user),
    permalink: t.permalink_url ?? null,
    artwork: cover(t.artwork_url, 't500x500'),
    artworkHd: cover(t.artwork_url, 't1080x1080'),
    durationMs: t.duration ?? 0,
    genre: t.genre ?? null,
    createdAt: t.created_at ?? null,
    plays: t.playback_count ?? 0,
    likes: t.likes_count ?? 0,
    reposts: t.reposts_count ?? 0,
    comments: t.comment_count ?? 0,
    streamable: Boolean(t.streamable)
  }
}

function fullTrack(t) {
  return {
    id: t.id,
    kind: t.kind ?? 'track',
    title: t.title ?? null,
    artist: miniUser(t.user),
    description: t.description ?? null,
    genre: t.genre ?? null,
    tags: typeof t.tag_list === 'string' ? (t.tag_list.match(/"[^"]+"|\S+/g) ?? []).map(s => s.replace(/"/g, '')) : [],
    permalink: t.permalink_url ?? null,
    artwork: cover(t.artwork_url, 't500x500'),
    artworkHd: cover(t.artwork_url, 't1080x1080'),
    waveformUrl: t.waveform_url ?? null,
    durationMs: t.duration ?? 0,
    duration: Math.round((t.duration ?? 0) / 1000),
    createdAt: t.created_at ?? null,
    releaseDate: t.release_date ?? null,
    labelName: t.label_name ?? null,
    license: t.license ?? null,
    streamable: Boolean(t.streamable),
    downloadable: Boolean(t.downloadable),
    downloadUrl: t.downloadable ? t.download_url ?? null : null,
    plays: t.playback_count ?? 0,
    likes: t.likes_count ?? 0,
    reposts: t.reposts_count ?? 0,
    comments: t.comment_count ?? 0,
    downloads: t.download_count ?? 0,
    publisher: t.publisher_metadata ?? null,
    monetization: t.monetization_model ?? null,
    policy: t.policy ?? null,
    station: t.station_urn ?? null
  }
}

function fullUser(u) {
  const visual = u.visuals?.visuals?.[0]?.visual_url ?? null
  return {
    id: u.id,
    kind: 'user',
    username: u.username ?? null,
    name: u.full_name || u.username || null,
    firstName: u.first_name ?? null,
    lastName: u.last_name ?? null,
    permalink: u.permalink_url ?? null,
    avatar: u.avatar_url ?? null,
    avatarHd: hd(u.avatar_url),
    banner: visual,
    city: u.city ?? null,
    country: u.country ?? null,
    bio: u.description ?? u.bio ?? null,
    website: u.website ?? null,
    websiteTitle: u.website_title ?? null,
    plan: u.plan ?? null,
    createdAt: u.created_at ?? null,
    verified: Boolean(u.verified ?? u.badges?.identity_verified ?? false),
    pro: Boolean(u.badges?.pro ?? false),
    followers: u.followers_count ?? 0,
    following: u.followings_count ?? 0,
    tracks: u.track_count ?? 0,
    playlists: u.playlist_count ?? 0,
    likes: u.likes_count ?? u.public_favorites_count ?? 0,
    reposts: u.reposts_count ?? 0,
    comments: u.comments_count ?? 0
  }
}

function simplePlaylist(p) {
  return {
    id: p.id,
    title: p.title ?? null,
    setType: p.set_type ?? 'playlist',
    artist: miniUser(p.user),
    permalink: p.permalink_url ?? null,
    artwork: cover(p.artwork_url, 't500x500'),
    artworkHd: cover(p.artwork_url, 't1080x1080'),
    trackCount: p.track_count ?? 0,
    durationMs: p.duration ?? 0,
    genre: p.genre ?? null,
    releaseDate: p.release_date ?? null,
    likes: p.likes_count ?? 0,
    reposts: p.reposts_count ?? 0,
    createdAt: p.created_at ?? null
  }
}

function fullPlaylist(p) {
  return {
    ...simplePlaylist(p),
    description: p.description ?? null,
    labelName: p.label_name ?? null,
    tags: typeof p.tag_list === 'string' ? (p.tag_list.match(/"[^"]+"|\S+/g) ?? []).map(s => s.replace(/"/g, '')) : [],
    tracks: (p.tracks ?? []).map(t => (t && t.title ? simpleTrack(t) : { id: t?.id ?? null }))
  }
}

export async function searchTracks(query, limit = 20, offset = 0) {
  const data = await api('/search/tracks', { q: query, limit, offset }, TTL.search)
  return (data.collection ?? []).map(simpleTrack)
}

export async function searchUsers(query, limit = 20, offset = 0) {
  const data = await api('/search/users', { q: query, limit, offset }, TTL.search)
  return (data.collection ?? []).map(u => ({ ...miniUser(u), followers: u.followers_count ?? 0, tracks: u.track_count ?? 0, verified: Boolean(u.badges?.identity_verified ?? false) }))
}

export async function searchAlbums(query, limit = 20, offset = 0) {
  const data = await api('/search/albums', { q: query, limit, offset }, TTL.search)
  return (data.collection ?? []).map(simplePlaylist)
}

export async function searchPlaylists(query, limit = 20, offset = 0) {
  const data = await api('/search/playlists', { q: query, limit, offset }, TTL.search)
  return (data.collection ?? []).map(simplePlaylist)
}

export async function resolve(scurl) {
  const data = await api('/resolve', { url: scurl }, TTL.resolve)
  const kind = data.kind ?? null
  const result = { kind, id: data.id ?? null }
  if (kind === 'track') result.track = fullTrack(data)
  if (kind === 'user') result.artist = fullUser(data)
  if (kind === 'playlist') result.playlist = fullPlaylist(await hydrate(data))
  return result
}

export async function artistId(ref) {
  if (ref.id && /^\d+$/.test(String(ref.id))) return Number(ref.id)
  if (ref.url) {
    const found = await resolve(ref.url)
    if (found.kind !== 'user' || !found.artist) throw new HttpError(400, 'URL does not point to an artist')
    return found.artist.id
  }
  throw new HttpError(400, 'Missing or invalid id or url parameter')
}

export async function getTrack(id) {
  const data = await api(`/tracks/${id}`, {}, TTL.track)
  return fullTrack(data)
}

export async function getTrackComments(id, limit = 20, offset = 0) {
  const data = await api(`/tracks/${id}/comments`, { limit, offset, threaded: 1, linked_partitioning: 1 }, TTL.comments)
  return {
    comments: (data.collection ?? []).map(c => ({
      id: c.id,
      body: c.body ?? null,
      createdAt: c.created_at ?? null,
      timestampMs: c.timestamp ?? null,
      artist: miniUser(c.user)
    })),
    next: data.next_href ?? null,
    cursor: cursorOf(data.next_href)
  }
}

export async function getRelated(id, limit = 10) {
  const data = await api(`/tracks/${id}/related`, { limit, linked_partitioning: 1 }, TTL.related)
  return (data.collection ?? []).map(t => simpleTrack(t))
}

export async function getArtist(id) {
  const data = await api(`/users/${id}`, {}, TTL.artist)
  return fullUser(data)
}

export async function getArtistTracks(id, limit = 20, offset = 0) {
  const data = await api(`/users/${id}/tracks`, { limit, offset, linked_partitioning: 1 }, TTL.artistLists)
  return {
    tracks: (data.collection ?? []).map(simpleTrack),
    next: data.next_href ?? null,
    cursor: cursorOf(data.next_href)
  }
}

export async function getArtistTopTracks(id, limit = 10) {
  const data = await api(`/users/${id}/toptracks`, { limit, linked_partitioning: 1 }, TTL.artistLists)
  return (data.collection ?? []).map(simpleTrack)
}

export async function getArtistPlaylists(id, limit = 20, offset = 0) {
  const data = await api(`/users/${id}/playlists`, { limit, offset, linked_partitioning: 1 }, TTL.artistLists)
  const items = (data.collection ?? []).map(simplePlaylist)
  const albumTypes = ['album', 'ep', 'single', 'compilation']
  return {
    albums: items.filter(p => albumTypes.includes(p.setType)),
    playlists: items.filter(p => !albumTypes.includes(p.setType)),
    next: data.next_href ?? null,
    cursor: cursorOf(data.next_href)
  }
}

export async function getArtistLikes(id, limit = 20, offset = 0) {
  const data = await api(`/users/${id}/likes`, { limit, offset, linked_partitioning: 1 }, TTL.artistLists)
  const tracks = (data.collection ?? []).map(item => item?.track).filter(Boolean).map(simpleTrack)
  return { tracks, next: data.next_href ?? null, cursor: cursorOf(data.next_href) }
}

export async function getPlaylist(id) {
  const data = await api(`/playlists/${id}`, {}, TTL.playlist)
  return fullPlaylist(await hydrate(data))
}

export async function getWaveform(id) {
  return cached(`waveform ${id}`, TTL.waveform, async () => {
    const track = await api(`/tracks/${id}`, {}, TTL.track)
    if (!track.waveform_url) throw new HttpError(404, 'Track has no waveform')
    const data = await getJson(track.waveform_url, { referer: 'https://soundcloud.com/' })
    return {
      trackId: track.id,
      width: data.width ?? 0,
      height: data.height ?? 0,
      samples: data.samples ?? []
    }
  })
}

// Full tracks before previews, progressive before HLS, AAC and higher bitrate first
function rank(t) {
  const protocol = t.format?.protocol
  const kind = protocol === 'progressive' ? 0 : /audio\/mp4/.test(t.format?.mime_type ?? '') ? 1 : 2
  const bitrate = Number(/(\d+)k/.exec(t.preset ?? '')?.[1] ?? 0)
  return (t.snipped ? 1000 : 0) + (/^abr/.test(t.preset ?? '') ? 100 : 0) + kind * 10 - bitrate / 100
}

export async function getStream(id) {
  return cached(`stream ${id}`, TTL.stream, async () => {
    const track = await api(`/tracks/${id}`, {}, TTL.track)
    const transcodings = track.media?.transcodings ?? []
    const open = transcodings
      .filter(t => ['progressive', 'hls'].includes(t.format?.protocol))
      .sort((a, b) => rank(a) - rank(b))
    for (const chosen of open) {
      let link = null
      try {
        link = await withClientId(cid => getJson(`${chosen.url}?client_id=${cid}`))
      } catch (err) {
        if (err.status === 404) continue
        throw err
      }
      return {
        url: link.url,
        preview: Boolean(chosen.snipped),
        protocol: chosen.format?.protocol ?? null,
        mimeType: chosen.format?.mime_type ?? null,
        preset: chosen.preset ?? null,
        quality: chosen.quality ?? null,
        durationMs: chosen.duration ?? track.duration ?? 0,
        transcodings: transcodings.map(t => ({
          preset: t.preset ?? null,
          quality: t.quality ?? null,
          protocol: t.format?.protocol ?? null,
          mimeType: t.format?.mime_type ?? null,
          snipped: Boolean(t.snipped)
        }))
      }
    }
    const encrypted = transcodings.some(t => /encrypted/.test(t.format?.protocol ?? ''))
    throw encrypted
      ? new HttpError(403, 'Track streams are DRM encrypted and cannot be played')
      : new HttpError(404, 'Track has no playable stream')
  })
}

function value(settled, fallback) {
  return settled.status === 'fulfilled' ? settled.value : fallback
}

// Reuploads often carry the artist and song in the title under an unrelated account
const VERSION_TAG = /^(?:(?:\d{4}\s+)?remaster(?:ed)?(?:\s+\d{4})?(?:\s+version)?|live(?:\s+(?:version|(?:at|in|from)\s+.+))?|(?:radio|extended)\s+mix|radio\s+edit|original\s+mix|(?:single|album)\s+version|acoustic(?:\s+(?:version|live))?|instrumental|mono|stereo|demo|sped\s+up|slowed(?:\s*(?:\+|&|and)?\s*reverb)?|reverb)$/i

const ARTIST_SPLIT = /^(.+?)\s+[-\u2013\u2014]\s+(.+)$/

// An artist and song title can be read two ways, so the other reading goes along as a fallback
export function lyricsQueryFor(track) {
  const title = cleanTitle(track.title ?? '')
  const publisher = track.publisher?.artist?.trim() ?? ''
  const owner = publisher || track.artist?.name || track.artist?.username || ''
  const duration = track.duration
  const split = title.match(ARTIST_SPLIT)
  if (!split) return { track: title, artist: owner, duration }

  const [, left, right] = split
  const leftIsSong = { track: left, artist: owner, duration }
  const rightIsSong = { track: right, artist: left, duration }
  if (VERSION_TAG.test(right)) return { ...leftIsSong, fallback: rightIsSong }
  if (!publisher || publisher.toLowerCase().includes(left.toLowerCase())) return { ...rightIsSong, fallback: leftIsSong }
  return { track: title, artist: owner, duration, fallback: leftIsSong }
}

export async function player({ url, id }) {
  let trackId = id
  if (!trackId && url) {
    const found = await resolve(url)
    if (found.kind !== 'track' || !found.track) throw new HttpError(400, 'URL does not point to a track')
    trackId = found.track.id
  }
  if (!trackId) throw new HttpError(400, 'Missing url or id parameter')
  const track = await getTrack(trackId)
  const [artist, stream, waveform, lyrics, related] = await Promise.allSettled([
    track.artist?.id ? getArtist(track.artist.id) : Promise.resolve(null),
    getStream(trackId),
    getWaveform(trackId),
    findLyrics(lyricsQueryFor(track)),
    getRelated(trackId, 10)
  ])
  const errors = {}
  const parts = { artist, stream, waveform, lyrics, related }
  for (const [name, part] of Object.entries(parts)) {
    if (part.status === 'rejected') errors[name] = part.reason?.expose ? part.reason.message : 'unavailable'
  }
  return {
    ...(Object.keys(errors).length ? { partial: true, errors } : {}),
    track,
    artist: value(artist, null),
    stream: value(stream, null),
    waveform: value(waveform, null),
    lyrics: value(lyrics, null),
    related: value(related, [])
  }
}
