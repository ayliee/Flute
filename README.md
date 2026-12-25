# Flute

> Free SoundCloud music API with live and synced lyrics. Pure JavaScript, zero dependencies, Vercel ready.

Flute scrapes SoundCloud for tracks, artists, albums and playlists, resolves playable stream URLs and waveforms, and attaches plain and time synced LRC lyrics from lrclib. One call to `/api/player` returns everything a music player needs. Open CORS, no API key, cached at the edge.

**Live instance: [flute-api.vercel.app](https://flute-api.vercel.app)** with the full interactive documentation at the root and a JSON endpoint index at [/api](https://flute-api.vercel.app/api).

When hosted on Vercel the root URL serves a complete interactive documentation page with integration guides for web apps, Discord bots, Python and anything else.

## Credits

Flute was made by **Ayle**, provided by **AeroX Development**.

## Run locally

```
node server.mjs
```

Set the port with `PORT=8080 node server.mjs`. Open http://localhost:3000 in a browser for the docs page.

## Deploy to Vercel

The repo is Vercel ready. No build step and no dependencies. Import the GitHub repo at vercel.com and choose **node** as the Framework Preset. `server.mjs` is detected as the server entrypoint and every request is routed to it, so the root URL immediately shows the full documentation page. That is exactly how the live instance at [flute-api.vercel.app](https://flute-api.vercel.app) runs.

## Caching and rate limits

- Every response carries `cache-control` with `s-maxage` and `stale-while-revalidate`, plus `vercel-cdn-cache-control`. On Vercel the edge CDN serves repeat requests without ever invoking the function.
- An in memory TTL cache holds results per warm instance, with LRU eviction, a size cap and request coalescing so identical concurrent requests trigger a single upstream call.
- Outbound calls are paced with small randomized gaps, retry with backoff on 429 and server errors, and use a stable browser identity per instance.
- The SoundCloud client id is scraped once, cached for an hour, and refreshed automatically when rejected.
- Stream URLs are signed and expire after roughly an hour, so stream and player responses use short cache lifetimes on purpose.

## Endpoints

| Path | Purpose |
| ---- | ------- |
| `/` | Interactive documentation page |
| `/docs` | Documentation page |
| `/api` | JSON endpoint index |
| `/health` | Health check with cache stats |
| `/api/search?q=&type=tracks,users,albums,playlists&limit=&offset=` | Search SoundCloud |
| `/api/resolve?url=` | Resolve any SoundCloud URL to track, artist or playlist |
| `/api/track?id=` | Full track details |
| `/api/track/comments?id=&limit=&cursor=` | Track comments |
| `/api/track/related?id=&limit=` | Related tracks |
| `/api/stream?id=` | Stream URL plus all available transcodings |
| `/api/waveform?id=` | Waveform samples for rendering |
| `/api/artist?id=,url=` | Full artist profile |
| `/api/artist/tracks?id=,url=&limit=&cursor=` | Artist uploads |
| `/api/artist/top?id=,url=&limit=` | Artist top tracks |
| `/api/artist/playlists?id=,url=&limit=&cursor=` | Albums and playlists split apart |
| `/api/artist/likes?id=,url=&limit=&cursor=` | Artist likes |
| `/api/playlist?id=` | Full album or playlist with tracks |
| `/api/lyrics?track=&artist=&album=&duration=` | Plain and synced lyrics |
| `/api/lyrics/search?track=&artist=&album=` | lrclib search, track is required |
| `/api/player?url=,id=` | Everything a music player needs in one call |

Artist endpoints accept a numeric `id` or a profile `url`. List endpoints return a `cursor` for the next page, pass it back as `cursor=` until it is `null`. Stream responses carry `preview: true` when only a short clip is available, and player responses list any failed part under `errors`.

## Structure

```
server.mjs         route table, request handler, docs page routing, listens on PORT
lib/docs.mjs       self contained documentation page
lib/config.mjs     cache lifetimes
lib/cache.mjs      TTL cache with coalescing and size cap
lib/stealth.mjs    browser identity and request pacing
lib/http.mjs       fetch client with retries and backoff
lib/response.mjs   JSON, HTML, CORS and CDN cache headers
lib/soundcloud.mjs SoundCloud data client and object shaping
lib/lrclib.mjs     lrclib lyrics client
lib/errors.mjs     errors that are safe to show to API callers
```

## Errors

Failures return `{ "error": "message" }` with a meaningful status: 400 for bad input, 403 for DRM streams, 404 when something does not exist, 405 for unsupported methods, 429 and 502 and 504 for upstream trouble, 500 for anything unexpected.

## Notes

Scraping SoundCloud may conflict with its terms of service; use this project
for personal, educational, and research purposes only.
