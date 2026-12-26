// Cache lifetimes in milliseconds and CDN lifetimes in seconds
const count = (value, fallback) => {
  const n = Number.parseInt(value ?? '', 10)
  return Number.isFinite(n) && n >= 0 ? n : fallback
}

// Requests allowed per client per window, zero turns the limit off
export const RATE = {
  points: count(process.env.RATE_LIMIT, 60),
  windowMs: (count(process.env.RATE_WINDOW_SECONDS, 60) || 60) * 1000
}

// Set to 1 only behind one reverse proxy that appends the forwarded for header. Vercel needs no setting
export const TRUST_PROXY = process.env.TRUST_PROXY === '1'

export const TTL = {
  clientId: 3_600_000,
  search: 600_000,
  track: 1_800_000,
  comments: 300_000,
  related: 900_000,
  artist: 21_600_000,
  artistLists: 1_800_000,
  playlist: 1_800_000,
  resolve: 1_800_000,
  stream: 600_000,
  waveform: 86_400_000,
  lyrics: 86_400_000,
  lyricsMiss: 600_000,
  lyricsSearch: 3_600_000
}

export const CDN = {
  none: 0,
  short: 300,
  medium: 1800,
  long: 21600,
  day: 86400
}
