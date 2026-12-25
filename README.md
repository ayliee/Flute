# SoundCloud Lyrics API

A dependency-free Node.js API that scrapes music from SoundCloud and pulls
live (plain) and synced (LRC) lyrics from lrclib. Built only with Node's
built-in modules and the global fetch, no npm packages required. Runs
locally and deploys to Vercel as a serverless function.

## Run locally

```
node server.js
```

Set the port with `PORT=8080 node server.js`.

## Deploy to Vercel

The repo is Vercel ready. No build step and no dependencies.

With the Vercel CLI:

```
npm i -g vercel
vercel
vercel --prod
```

Or push the folder to GitHub and import it at vercel.com. Vercel detects
`vercel.json` and the `api/index.js` function automatically.

## Caching and rate limits

The API is built to stay fast and light on upstream traffic.

- Every response carries `cache-control` with `s-maxage` and
  `stale-while-revalidate`, plus `vercel-cdn-cache-control`. On Vercel the
  edge CDN serves repeat requests without ever invoking the function.
- An in memory TTL cache holds SoundCloud and lrclib results per warm
  instance, with a size cap and request coalescing so identical concurrent
  requests trigger a single upstream call.
- Outbound calls are paced with small randomized gaps, retry with backoff
  on 429 and server errors, and use a stable browser identity per instance
  including realistic headers and an anonymous session cookie.
- The SoundCloud client id is scraped once, cached for an hour, and
  refreshed automatically when rejected.

Stream URLs are signed and expire after roughly an hour, so stream and
player responses use short cache lifetimes on purpose.

## Endpoints

| Path | Purpose |
| ---- | ------- |
| `/` | List all endpoints |
| `/health` | Health check with cache stats |
| `/api/search?q=&type=tracks,users,albums,playlists&limit=&offset=` | Search SoundCloud |
| `/api/resolve?url=` | Resolve any SoundCloud URL to track, artist or playlist |
| `/api/track?id=` | Full track details |
| `/api/track/comments?id=&limit=` | Track comments |
| `/api/track/related?id=&limit=` | Related tracks |
| `/api/stream?id=` | Stream URL plus all available transcodings |
| `/api/waveform?id=` | Waveform samples for rendering |
| `/api/artist?id=,url=` | Full artist profile |
| `/api/artist/tracks?id=,url=&limit=&offset=` | Artist uploads |
| `/api/artist/top?id=,url=&limit=` | Artist top tracks |
| `/api/artist/playlists?id=,url=&limit=&offset=` | Albums and playlists split apart |
| `/api/artist/likes?id=,url=&limit=` | Artist likes |
| `/api/playlist?id=` | Full album or playlist with tracks |
| `/api/lyrics?track=&artist=&album=&duration=` | Plain and synced lyrics |
| `/api/lyrics/search?track=&artist=&album=` | lrclib search |
| `/api/player?url=,id=` | Everything a music player needs in one call |

The player endpoint returns track details, artist profile, stream, waveform,
lyrics and related tracks together. Parts that fail come back as null so one
weak link never breaks the payload.

Artist endpoints accept a numeric `id` or a profile `url`.

## Structure

```
server.js          route table, request handler, local listener
api/index.js       Vercel serverless entrypoint
lib/config.js      cache lifetimes
lib/cache.js       TTL cache with coalescing and size cap
lib/stealth.js     browser identity and request pacing
lib/http.js        fetch client with retries and backoff
lib/response.js    JSON, CORS and CDN cache headers
lib/soundcloud.js  SoundCloud data client and object shaping
lib/lrclib.js      lrclib lyrics client
```

## Notes

Scraping SoundCloud may conflict with its terms of service; use this project
for personal, educational, and research purposes only.
