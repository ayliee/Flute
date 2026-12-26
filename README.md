# Flute

> Free SoundCloud music API with live and synced lyrics. Pure JavaScript, zero dependencies, Vercel ready.

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https%3A%2F%2Fgithub.com%2Fayliee%2FFlute)

Flute scrapes SoundCloud for tracks, artists, albums and playlists, resolves playable stream URLs and waveforms, and attaches plain and time synced LRC lyrics from lrclib. One call to `/api/player` returns everything a music player needs. Open CORS, no API key, cached at the edge.

**Live instance: [flute-api.vercel.app](https://flute-api.vercel.app)** with the full interactive documentation at the root and a JSON endpoint index at [/api](https://flute-api.vercel.app/api).

When hosted on Vercel the root URL serves a complete interactive documentation page with integration guides for web apps, Discord bots, Python and anything else.

## Install and run

You need Node.js 22 or newer. Flute has no dependencies, so there is nothing to install.

```
git clone https://github.com/ayliee/Flute.git
cd Flute
npm start
```

Open http://localhost:3000 in a browser for the docs page, or http://localhost:3000/api for the JSON endpoint index. Change the port with `PORT=8080 npm start`.

## Use it

```
curl "http://localhost:3000/api/search?q=coldplay&limit=5"
curl "http://localhost:3000/api/player?id=2444399448"
```

Responses are JSON with open CORS, so a browser app can call Flute directly. `/api/player` returns everything a player needs in one call and accepts either `id` or `url`. Stream URLs expire after about an hour, so fetch them fresh rather than storing them.

## Configuration

| Variable | Default | Purpose |
| -------- | ------- | ------- |
| `PORT` | `3000` | Port the local server listens on, for example `PORT=8080 node server.mjs` |
| `PUBLIC_URL` | unset | Base URL written into the docs examples. Without it the URL comes from the request `Host` header, checked against a safe pattern |
| `RATE_LIMIT` | `60` | Requests each client may make per window. `0` turns the limit off |
| `RATE_WINDOW_SECONDS` | `60` | Length of the rate limit window in seconds |
| `TRUST_PROXY` | unset | Set to `1` behind one reverse proxy such as nginx. Clients are then identified by the last `X-Forwarded-For` address. Leave it unset otherwise, because anyone can send that header. Not needed on Vercel: when its `VERCEL` system variable is present, Flute reads `x-real-ip` |

## Tests

```
npm test
```

The suite uses `node:test` and mocks every upstream call, so it never touches SoundCloud or lrclib. It covers routing, validation, the lyrics title rules, the client id fallback, the request queue, the rate limit and the artwork sizes.

## Deploy to Vercel

The repo is Vercel ready. No build step and no dependencies. Click the Deploy with Vercel button at the top, or import the GitHub repo at vercel.com and choose **node** as the Framework Preset. `server.mjs` is detected as the server entrypoint and every request is routed to it, so the root URL immediately shows the full documentation page. That is exactly how the live instance at [flute-api.vercel.app](https://flute-api.vercel.app) runs.

## Caching and rate limits

- Every response carries `cache-control` with `s-maxage` and `stale-while-revalidate`, plus `vercel-cdn-cache-control`. On Vercel the edge CDN serves repeat requests without ever invoking the function.
- An in memory TTL cache holds results per warm instance, with LRU eviction, a size cap and request coalescing so identical concurrent requests trigger a single upstream call.
- Outbound calls go through a queue per host with at most six requests in flight, served first in first out. Failed attempts retry with backoff, and a request does not hold a slot while it waits to retry. Calls to SoundCloud use one fixed browser identity.
- Each client gets `RATE_LIMIT` requests per `RATE_WINDOW_SECONDS` (default 60 per minute). `/api/player` and `/api/enrich` cost 5 requests, other routes cost 1. Over the limit the response is a 429 with `Retry-After`. The docs page, `/api` and `/health` are never limited. Responses served from the CDN never reach the function, so they do not count.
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
server.mjs         entry point, listens on PORT and exports the handler for Vercel
lib/app.mjs        route table, request handler and rate limit wiring
lib/docs.mjs       self contained documentation page
lib/config.mjs     cache lifetimes, rate limit and proxy settings
lib/cache.mjs      TTL cache with coalescing and size cap
lib/ratelimit.mjs  fixed window rate limit with bounded memory
lib/stealth.mjs    browser identity and the per host request queue
lib/http.mjs       fetch client with retries and backoff
lib/response.mjs   JSON, HTML, CORS and CDN cache headers
lib/soundcloud.mjs SoundCloud data client and object shaping
lib/lrclib.mjs     lrclib lyrics client
lib/errors.mjs     errors that are safe to show to API callers
test/              node:test suites with mocked upstream calls
```

## Errors

Failures return `{ "error": "message" }` with a meaningful status: 400 for bad input, 403 for DRM streams, 404 when something does not exist, 405 for unsupported methods, 429 when a client is over Flute's rate limit or SoundCloud is rate limiting (`Retry-After` says when to try again), 502 and 504 for upstream trouble, 500 for anything unexpected.

## Notes

Flute is unofficial and not affiliated with SoundCloud or lrclib. Scraping SoundCloud may conflict with its terms of service; use this project
for personal, educational, and research purposes only.

## Contributing

Issues and pull requests are welcome. Run `npm test` before opening a pull request, and keep Flute free of runtime dependencies.

## License

MIT. See [LICENSE](LICENSE).

Made by Ayle, provided by AeroX Development

