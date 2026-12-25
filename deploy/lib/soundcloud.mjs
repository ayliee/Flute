// SoundCloud data client with caching and full object shaping
import { getJson, getText } from './http.mjs'
import { cached, drop } from './cache.mjs'
import { TTL } from './config.mjs'
import { getLyrics } from './lrclib.mjs'

const HOME = 'https://soundcloud.com'
const API = 'https://api-v2.soundcloud.com'

function readClientId(code) {
  const match = code.match(/client_id["']?\s*[:=]\s*["']([a-zA-Z0-9]{8,})["']/)
  return match ? match[1] : null
}

async function scrapeClientId() {
  const page = await getText(HOME, { accept: 'text/html,application/xhtml+xml' })
  const scripts = [...page.matchAll(/<script[^>]+src="([^"]+\.js)"/g)].map(m => m[1])
  for (const part of scripts) {
    const src = part.startsWith('http') ? part : HOME + part
    const code = await getText(src, { accept: '*/*' })
    const id = readClientId(code)
    if (id) return id
  }
  throw new Error('Unable to resolve SoundCloud client id')
}

let clientId = null

async function getClientId() {
  if (clientId) return clientId
  return cached('soundcloud client id', TTL.clientId, async () => {
    clientId = await scrapeClientId()
    return clientId
  })
}

async function refreshClientId() {
  clientId = null
  drop('soundcloud client id')
  return getClientId()
}

async function api(path, params = {}, ttl) {
  const key = `${path} ${JSON.stringify(params)}`
  const run = async () => {
    const execute = async () => {
      const id = await getClientId()
      const query = new URLSearchParams({ ...params, client_id: id, app_locale: 'en' })
      return getJson(`${API}${path}?${query}`)
    }
    try {
      return await execute()
    } catch (err) {
      if (err.status !== 401 && err.status !== 403) throw err
      await refreshClientId()
      return execute()
    }
  }
  return ttl ? cached(key, ttl, run) : run()
}

function hd(url) {
  return url ? url.replace('large', 't500x500') : null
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

export function simpleTrack(t) {
  return {
    id: t.id,
    title: t.title ?? null,
    artist: miniUser(t.user),
    permalink: t.permalink_url ?? null,
    artwork: t.artwork_url ?? null,
    artworkHd: hd(t.artwork_url),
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

export function fullTrack(t) {
  return {
    id: t.id,
    kind: t.kind ?? 'track',
    title: t.title ?? null,
    artist: miniUser(t.user),
    description: t.description ?? null,
    genre: t.genre ?? null,
    tags: typeof t.tag_list === 'string' ? (t.tag_list.match(/"[^"]+"|\S+/g) ?? []).map(s => s.replace(/"/g, '')) : [],
    permalink: t.permalink_url ?? null,
    artwork: t.artwork_url ?? null,
    artworkHd: hd(t.artwork_url),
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

export function fullUser(u) {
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
    artwork: p.artwork_url ?? null,
    artworkHd: hd(p.artwork_url),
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
  if (kind === 'playlist') result.playlist = fullPlaylist(data)
  return result
}

export async function artistId(ref) {
  if (ref.id && /^\d+$/.test(String(ref.id))) return Number(ref.id)
  if (ref.url) {
    const found = await resolve(ref.url)
    if (found.kind !== 'user' || !found.artist) throw new Error('URL does not point to an artist')
    return found.artist.id
  }
  throw new Error('Missing id or url parameter')
}

export async function getTrack(id) {
  const data = await api(`/tracks/${id}`, {}, TTL.track)
  return fullTrack(data)
}

export async function getTrackComments(id, limit = 20) {
  const data = await api(`/tracks/${id}/comments`, { limit, offset: 0, threaded: 1, linked_partitioning: 1 }, TTL.comments)
  return {
    comments: (data.collection ?? []).map(c => ({
      id: c.id,
      body: c.body ?? null,
      createdAt: c.created_at ?? null,
      timestampMs: c.timestamp ?? null,
      artist: miniUser(c.user)
    })),
    next: data.next_href ?? null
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
    next: data.next_href ?? null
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
    next: data.next_href ?? null
  }
}

export async function getArtistLikes(id, limit = 20) {
  const data = await api(`/users/${id}/likes`, { limit, linked_partitioning: 1 }, TTL.artistLists)
  const tracks = (data.collection ?? []).map(item => item?.track).filter(Boolean).map(simpleTrack)
  return { tracks, next: data.next_href ?? null }
}

export async function getPlaylist(id) {
  const data = await api(`/playlists/${id}`, {}, TTL.playlist)
  return fullPlaylist(data)
}

export async function getWaveform(id) {
  return cached(`waveform ${id}`, TTL.waveform, async () => {
    const track = await api(`/tracks/${id}`, {}, TTL.track)
    if (!track.waveform_url) throw new Error('Track has no waveform')
    const data = await getJson(track.waveform_url, { referer: 'https://soundcloud.com/' })
    return {
      trackId: track.id,
      width: data.width ?? 0,
      height: data.height ?? 0,
      samples: data.samples ?? []
    }
  })
}

function pickTranscoding(transcodings) {
  const progressive = transcodings.find(t => t.format?.protocol === 'progressive')
  if (progressive) return progressive
  const hlsAac = transcodings.find(t => t.format?.protocol === 'hls' && /audio\/mp4/.test(t.format?.mime_type ?? ''))
  if (hlsAac) return hlsAac
  return transcodings.find(t => t.format?.protocol === 'hls') ?? null
}

export async function getStream(id) {
  return cached(`stream ${id}`, TTL.stream, async () => {
    const track = await api(`/tracks/${id}`, {}, TTL.track)
    const transcodings = track.media?.transcodings ?? []
    const chosen = pickTranscoding(transcodings)
    if (!chosen) {
      const encrypted = transcodings.some(t => /encrypted/.test(t.format?.protocol ?? ''))
      throw new Error(encrypted
        ? 'Track streams are DRM encrypted and cannot be played'
        : 'Track has no playable stream')
    }
    const cid = await getClientId()
    const link = await getJson(`${chosen.url}?client_id=${cid}`)
    return {
      url: link.url,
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
  })
}

function value(settled, fallback) {
  return settled.status === 'fulfilled' ? settled.value : fallback
}

export async function player({ url, id }) {
  let trackId = id
  if (!trackId && url) {
    const found = await resolve(url)
    if (found.kind !== 'track' || !found.track) throw new Error('URL does not point to a track')
    trackId = found.track.id
  }
  if (!trackId) throw new Error('Missing url or id parameter')
  const track = await getTrack(trackId)
  const lyricsQuery = {
    track: cleanTitle(track.title ?? ''),
    artist: track.artist?.name ?? track.artist?.username ?? '',
    duration: track.duration
  }
  const [artist, stream, waveform, lyrics, related] = await Promise.allSettled([
    track.artist?.id ? getArtist(track.artist.id) : Promise.resolve(null),
    getStream(trackId),
    getWaveform(trackId),
    getLyrics(lyricsQuery),
    getRelated(trackId, 10)
  ])
  return {
    track,
    artist: value(artist, null),
    stream: value(stream, null),
    waveform: value(waveform, null),
    lyrics: value(lyrics, null),
    related: value(related, [])
  }
}
